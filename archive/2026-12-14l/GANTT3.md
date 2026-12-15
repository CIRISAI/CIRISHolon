# GANTT3: where the programme stands, 2026-12-13

*`GANTT.md` is the build graph. `GANTT2.md` is the log. This file is the third view: what stands today, what each
remaining row of the fair table owes, and which runs are light and which are heavy. It is rewritten, not appended.
The previous text (2026-12-06) is `archive/2026-12-13c/GANTT3.md`. Every claim cites its record. A front not named
here stands as `CAMPAIGNS.md` has it.*

## In one paragraph

The frame's epoch is where the forces unify. The frame's own walk puts the origin of matter at `1.25e16` to
`1.85e16` GeV (`OBJECT.md`, "The frame's own walk: the measured result"), and at that scale the engine finds the
three gauge couplings meeting at two loops, inside the window for partner particles at 833 to 2764 GeV on one
particle content (`conformance/unify/ONE_CONTENT1_RESULTS.md`); at 3 TeV, `M_U = 1.044e16` GeV and
`1/alpha_U = 26.03`. It finds SO(10)'s 16 as the smallest single home of one generation, with
`sin^2 theta_W = 3/8`, and the generation's charges as the unique answer of their size. From one Yukawa coupling
fixed by the tau mass it gives the top mass at `174.8` GeV (measured `172.57`), the strong coupling at `0.1196`
(measured `0.1179`) and the proton mass at `0.977` GeV (measured `0.938`). The same walk joins the matter excess to
dark energy: its final horizon is `1.979e61` cells, within a factor of `1.93` of the measured `1.026e61`, and it gives
a lightest neutrino of `2.24` meV. The fair table stands at 15 of 18 for the frame (12 derived, 6 partly, none open)
against the smooth GUT's 7 and the Standard Model's 2 (`STEELMAN.md`, "The frame against a smooth universe, counted
fairly"; `CLAUDE.md`, "The maximal").

## The rows that remain

Eleven rows are derived. Seven are not, and each has its owed edge as a number (`conformance/unify/GAPS_18.md`;
`STEELMAN.md`, "The owed edges").

| row | what the record holds | what moves it to derived | campaigns | lane |
|---|---|---|---|---|
| one top speed | one cell per frame proved; the price `0.0205139` alike on three directions | the term that gives the electron and light one speed; the price's closed form | 44, 128 | heavy |
| gauge couplings | `sin^2 theta_W = 0.2317`, `alpha_s = 0.1179` from one measured coupling | the join's coupling from the three copies; the last measured coupling | 130, 136 | light |
| other masses, quark mixing, Higgs | three copies and one heavy; the Higgs bracketed, `118.9` to `135.8` GeV | what breaks rank one: the light families' masses, the mixing's size, the Higgs at one tan beta | 131, 135, 88 | light |
| neutrino mass values | `2.24`, `8.96`, `50.17` meV from the rule | the rule from the walk, and which pattern takes which mass | 118 | light |
| matter over antimatter | the loop closes on the measured horizon at tan beta `51.9`, `K = 2.86` | one tan beta for the join and the top; what fills the heavy states at the first frame | 136, 117 | light |
| the early universe and its ripples (in part) | the start it needs is the walk's own first frame; that frame leaves no primordial B-modes, `r = 4.8e-73`, with thermal gravitons at `0.70` K (FIRST-HEAT-3, arm B3, read on the kernel) | the first frame's rates and the size and tilt of the ripples it leaves in the sky | 117, 119 to 122 | light, then heavy |

## The light lane: Lean, hand counts and runs on the processor

| | piece | state today | next |
|---|---|---|---|
| A | **the cell** (38), paid | the step holds one word counted whole, four bits: `4 sqrt(ln 2) = 3.330` Planck lengths, the cell `1.110`, inside the measured `1.08` to `1.24` (`ClosedGroup.lean`, `conformance/unify/CLOSED_GROUP.md`). Under the share's reading CELL-BEAT-2 gives `0.9559` at the standing read and `0.7792` held by the pump, and CELL-BEAT-3's sums are banked on `unify/cell-beat1`. | the counts quoted in cells and frames restated at the cell's own length; what in the walk sets the pump against the turn on the wall, one debt with the hand's size (44) and with the next order of a closed set's mass (139) |
| B | **the third** (130) | proved and on main: one read on three copies gives each copy a third of its rate and its class the whole, so one copy's coupling is the whole's over `sqrt 3` (`lean/CIRISHolon/ThirdShare.lean`, 12 theorems; `conformance/unify/THIRD_SHARE.md`). `1.7321` stands beside the join's factor `1.731`, and `0.5774` beside the unified coupling where the top fits, `0.562` to `0.582`. THIRD-JOIN-1 is read (branch `unify/third-join1`, `THIRD_JOIN1_RESULTS.md`), T-MET and J-WIDE as staked: at the unified coupling `1 / sqrt 3` the top is `173.266` GeV at 1 TeV (`172.651` to `173.363` over the partner window) against `172.57 +- 0.29`, and the join closes at a cell of `1.275` Planck lengths | which word is read as one copy: the derivation that turns the hit into a derived row |
| C | **one tan beta** (136) | at the third the tau fixes tan beta at `49.26`, where the top is `0.40 %` from its measured value and the join closes at a cell of `1.275` Planck lengths; the three units of tan beta that stood between the join and the top stand as `3.1 %` in the cell's width | the cell (A); the bottom and the Higgs at this tan beta, staked before they are read |
| D | **what breaks rank one** (131, 135, 88) | strong CP is kept by every breaking (`StrongCP.lean`); six copies as three classes and two parities (`SixCopies.lean`, `SixSpin.lean`) | the six-spin form's levels against the measured mass ratios as the turn varies; the mixing's phase on the up and the down forms; the Higgs at C's tan beta |
| E | **the neutrino rule** (118) | the rule's form, `1 : 4 : (3 + sqrt 3)^2` (`Locks.lean`) | the rule from the walk: a returning pattern's own cost under a read; which pattern takes which mass |
| F | **the first frame** (119, 120, 121) | the start is a bath at the Planck scale; filled heavy states give the right sign; the filling asks for a rate equal to the expansion at the first frame, `428` times the published one (FIRST-FILL-1, read) | the walk's own filling rate at the first frame, the gravitinos, the washout that changes lepton number by two (DL2-WASH-1, frozen) |
| G | **the unfitted point against a second data set** (141), **the organised portion** (142) | sized on 2026-12-13: 141 runs on one processor core with a recombination module written in Rust for `theta*` to `2e-5`; the pair to read is the survey alone against the microwave sky with one supernova set | 141's stake, after four rulings (below); 142's stake |

## The heavy lane: one device job at a time, sized on 2026-12-13

The sizes are from six engineering spikes, read and measure only (branch `kernel/final-spike`,
`conformance/kernel_spike/`).

| | run | state today | size and what it needs |
|---|---|---|---|
| 1 | **HAND-5, light's lines** (44; processor) | the four-band integrand certified on `kernel_h5.wasm`; both driver gates pass (branch `hand1/drive-amend2`): G-DW, the driver against its referee in every bit on four cases, on one thread and on four; G-DWa, the four-band line at `λ = 0` against the sum of the two lists to `2.4e-8` and `8.1e-8` under a bar of `9e-5`; both plants caught | 108 lines at `T = 1e-10`, `T2 = 1e-9`, and 54 for the reversed carrier and the longitudinal lines; the cost probe, then the reader, then outcome 2 first |
| 2 | **HAND-5, the electron's read** (44; the card) | not built. The 4 by 4 line factors exactly into two poles of rank 2 (`cos Phi = cos m cos omega`, checked on 2,000 points to `1.4e-15`), so Route R's point set carries over (`SPIKE_ROUTE_R.md`) | levels 3 and 4 are enough (`5.5e-7` a step against `6.7e-6`); the least staked set is 277 million points, the full set 840.5 million; five new pieces of kernel and host; three items need an amendment to the frozen stake first (below) |
| 3 | **PRICE-FORM-2** (128; the card) | 75 records on the branch `unify/price-form2-run`, all sound; the queue stopped when the machine slept. Row A's step ratio reads `0.758` against the staked `1/8`, so the frozen grid reads NOT-PINNED (`SPIKE_PRICE_FORM2.md`) | 3,758,547,264 points left on the grid; `1.78e9` for the device plants; `1.27e10` for the controls. Deciding `32/9` at `1e-6` takes a new staked design: the split cells first, then the leading term subtracted at the face points. The runner takes a sleep inhibitor and a fault for a suspend |
| 4 | **the ripples** (122; the card; held) | RIPPLES-1's long reads are held by the research lead's word of 2026-12-09. Lane D-W: steps 1 and 2 certified, step 3 banked and its gate XW6 owed (`SPIKE_RIPPLES.md`) | `3.02e12` summands with the gates. Line P at `L = 2048` as one phase takes 24.2 GB of memory and 72.5 GB of scratch, more than the machine holds; twelve sub-phases change no bit. A record that carries every momentum at once takes 16 band evaluations where today's takes 180, by an amendment to the lane's contract |

## The final kernel

Sixteen kernel trees stand across the branches (`SPIKE_FINAL_KERNEL.md`). Every fragment two forks share is the same
in every byte except the memory map and the hand's fragment, and no name is defined twice. What blocks a join is
pages 497 to 524, where HAND-1, HAND-5 and the word-cost tier sit on the lanes' region. A trial join of HAND-1, HAND-5
and L2 passed every bit line of all three, and moving the hand's two tiers above the lanes changed no output.

What the kernel's own words show (`KERNEL_PHILOLOGY.md`, `WAT_STYLE.md`):

- **One walk and one read is the frame's sentence, and the kernel has 23 bodies that step the walk, 12 that take the
  read and 11 that run a beat.** They write the one schedule, `0 1 2 1 0 | 1 2 0 2 1 | 2 0 1 0 2`, nine ways. One
  schedule table and seven sub-step leaves, one for each representation, serve 22 of the 23; three read leaves serve
  11 of the 12.
- **The ladder page runs the Rust engine.** No rung is drawn from a kernel tier. The tiers that compute each rung
  exist for rungs 1, 3, 7 and 9, and the fragments' order is the order they were made, not the ladder's.
- **Documentation moves no byte.** A comment never changes the built kernel's digest, and renaming an internal name
  changes the name section and nothing in the code. Two fragments, the walk and the read, were documented to the
  standard (18 comment lines to 120, and 26 to 167) and the kernel built to the same `519ce282`.
- **ONE-READ-1 covers 5 of the 12 read bodies.** The run owed reads the other seven against the one read.

Tasks, in order:

1. The research lead's rulings on the words marked AMEND, and on the final page map.
2. Every fragment documented to the standard, with the digest proof, on main and on each fork as it joins.
3. The manifest, one row for each tier (its rung, its Lean theorem, its fragments, its pages, its header, its export
   prefix), and the build that reads it; it rebuilds each fork's binary in every byte before anything is joined.
4. The joins by digest: the lanes' forks, then L2, then the word-cost tier moved, then HAND-1 and HAND-5 moved.
5. One numerics fragment, one box rule, one schedule table with its leaves, one read: body for body, every gate rerun.
6. One translator to the device, with its plants.
7. The ladder's scenes drawn from the kernel's tiers, rung by rung.

## Waiting on the research lead's word

- **PRICE-FORM-2:** resuming the queue, which pushes after each group; landing its second amendment
  (`unify/price-form2-run`, `1156e055`); and whether the closed form's decision is restaked with the new design.
- **The ripples:** release of the held reads, and the split of line P into sub-phases.
- **HAND-5's electron:** an amendment to the frozen stake on three items: the outer state read at rank 2; plant P-W9,
  which as written cannot fail its gate; where the carrier's two insertions sit in frame time.
- **COSMO-POINT-2:** which microwave-sky block, which supernova set is primary, how the shared measurement is carried,
  where the data files live.
- **The kernel:** the words marked AMEND; the final page map.
- **Carried from earlier:** WORD-COST-4's duplicate amendment; plant P8 of CELL-BEAT-2 and which of its two reads the
  record carries; `PRIOR_ART.md` C28b's wording now that KEYSTONE-1 is read.

## Standing rules, so they are not repeated

- This file is rewritten when a front closes or a date passes; the earlier text goes whole to `archive/`.
- A stake is committed alone before its instrument; one review, fixes in one pass, then the freeze.
- Gates before reads; every gate has a plant; a red gate means no read.
- Every build and run goes through the machine's scheduler, with the memory it will use and no more.
- A device job holds a sleep inhibitor: the machine suspends when its lid closes.
