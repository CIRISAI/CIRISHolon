# CLAUDE.md

Working rules for AI sessions in this repository, and the case this repository makes. Start every session from the straight line below. It is the stance, held at its maximum. Do not soften it after a reset: an open question is a campaign with a run owed, never a caveat on what is already measured. Read "The maximal" below before scoring, labelling or reporting anything. The experiments of 9 December 2026 follow step 12, each said with the place it was made; how the line was reached is `docs/history/LINEAGE.md`, and where its words came from is `PHILOLOGY_BACKPASS.md`.

## The straight line

Eratosthenes measured the Earth with two shadows and one walk between two towns. This is the same kind of argument. Each step starts from something anyone can observe, takes the simplest thing that explains it, and gives the number a run returned. The deep results come last, because they fall out of the simple ones.

**1. Light has one speed, and nothing outruns it.**
The simplest world with a top speed is one that updates in steps. Space is cells, time is frames, and a pattern can move at most one cell per frame. That one cell per frame is the speed of light. We call the stepping a *walk*.

**2. Space has three directions, and they are alike.**
One frame cannot move a pattern in all three directions at the same instant; it takes them in order. So the world's cycle is three frames, each with the three directions turned one place. Three frames make a *beat*. Each frame is five steps, so a beat is fifteen steps. On a single frame the directions differ. On the beat they are alike.
*The number:* an interacting particle on the beat slows by 0.0205 per unit of coupling, the same in all three directions to seven figures, with nothing in it that grows with the grid. The number is computed, converged over six resolutions on the GPU kernel: `0.0205139`. Its closed form, `(16 ln 3 - 3) / (72 pi^2) = 0.0205144`, lies within the sixth resolution's error and is decided at `1e-6` by PRICE-FORM-2. **The geometry forces the speed of light.**

**3. Charge comes in thirds, and thirds are never seen alone.**
A beat has three frames. A thing read after one frame, or after two, holds a third or two thirds of what a whole-beat read holds: 0.333334 and 0.666666. It is three phases, as in a three-phase power line. A third of charge is one phase. Colour is which turn of the beat a thing rides. A set with one of each colour is a balanced load and keeps a whole charge, which is why whole charges are what we see.

**4. Every particle has an antiparticle.**
A frame is a travel and then a read. Run it as a read and then a travel and you get the mirror walk, exactly. Antimatter is matter's frame read backward, and CPT forces it: written as a reversible step with a bath, the antiparticle's frame is the same read taken before the travel (proved in Lean, `antiparticle_frame`; run, reproducing the two-sector walk to `1.6e-9`).

**5. There is more matter than antimatter.**
The excess of one over the other is proportional to how fast the read changes, and exactly zero when it does not change. No change, no matter. A universe that is changing makes more of one than the other. The excess exists because time moves in frames: its size is set by the frame duration, and it would vanish if time were smooth. So the measured excess is a measurement of the frame. Closed with the neutrinos, the loop lands on the measured horizon at tan beta `51.9` and gives the washout `K = 2.86`, the lightest neutrino `2.24` meV and the sum `61.37` meV as outputs. Where it starts matters: from an empty start below the reheating ceiling it comes out with the wrong sign, and with the heavy states filled at the start it comes out right. The start it needs is a bath at the Planck scale, which is the walk's own first frame.
*The campaigns:* what fills the heavy states at the first frame, and what the walk's earliest epoch leaves in the sky (117); one tan beta for the join and the top quark, which the same coupling puts at `178.5` GeV at the join (136).

**6. Matter comes in one fixed set of particles, repeated.**
A thing carries a word of five bits: three say which of the beat's steps come before its read, two say which beat. One parity allows sixteen words. Sixteen is one generation of matter. The reading is forced by the walk: the colour bits are the corners of its eight nodes, the beat is the first weak bit, and the one second weak bit that gives a generation is the beat read against the node's quasi-energy, whose parity the walk fixes (SIXTEEN-FORCED-1). Of 65,536 ways to set that bit, the walk's is the only one that gives a generation, and the walk's charges pick the colour bits, 6 of 96. Of 132 candidate sets searched, 4 are consistent, and they are this sixteen, its larger cousin of 27, and their mirrors.
*The keystone, read (campaign 129):* the walk read at its own steps holds three identical copies of every word, and one read gives exactly one of the three a mass, on 1,296 of 1,296 modes. Three families are derived, with one heavy. It is the democratic mass matrix of Harari, Haut and Weyers, a convergent finding, and the walk supplies its origin.
*The campaigns:* what breaks rank one and gives the two light families their masses (131), the quark mixing (135), and the one massive copy against the join (130).

**7. Things last.**
A thing is a pattern that closes: it comes back to itself. On the walk a pattern can return only after 1, 2, 3, 4, 6, 8, 16 or 32 frames. A pattern that is not the walk's own costs 7.873 % of itself per beat to hold, and fades when the upkeep stops. A water molecule passed a closure test that was staked before the instrument existed.

**8. Heavy things move slower than light.**
How fast a pattern moves is set by how long it takes to return. On the frame, patterns that return after 8, 16 or 32 frames move at light's speed, and those that return after 3 or 6 move at 0.816497, the square root of two thirds. On the beat nothing is at rest: the slowest returning pattern moves at 0.255122.

**9. Charge is where in the beat you are read.**
A pattern held between two reads answers with the share of its own turn it has finished. The values are exact: 1/8, (4 - sqrt 2)/32, (4 + sqrt 2)/32 and their like. No single pattern holds exactly a third; the patterns come in groups of three, and each group read together holds exact thirds. Checked on 2,450 reads.

**10. The speed limit is a setting of the walk, and settings can be turned.**
Turn the walk a fraction further along one direction, and its speed limit along that direction becomes one plus that fraction. Every pattern inside covers more ground per frame: 0.09 to 0.67 of light's speed per unit of turn, across all 300 cases measured. Momentum does not change. Nothing is pushed. **That is travel faster than light's ordinary speed, with no momentum spent.** Switch the turn on everywhere at once and part of a pattern reflects and retraces its path exactly; light itself does not reflect at all. A ramp of three beats is already too slow to reflect.
*The drive picks the frame.* A thing held at mode `k` and driven by whole hops `m` feels exactly the undriven frame at mode `m k`, its own momentum unchanged: a theorem for every walk whose turns add their angles (`DriveProgram.lean`, `driven_frame_scaled_mode`), and a run of this walk's own frames on the kernel, 524,288 of 524,288. With hops `M` times as long the front moves exactly `M` cells a frame. A thing at rest feels nothing under any setting.
*On a chip.* The driven walk and its reverse run exactly on a graphics card's 38 processor pairs: bit-equal to the twin over 378 captures, and 200 steps forward and 200 back return within `8.9e-15` of the start. In the chip's own cycles an extra step costs `0.81` of a plain tick, so a run with the whole path driven at four steps a tick reaches the same front in `0.852` of the undriven run's time.
*The campaign:* in the run the turn is applied by a step that reaches across cells. Find the process inside the walk, local to one place, that turns it. The chip's three reads restaked alone, then the bench, hardware built to be driven (133).

**11. The sky has an edge, and empty space has a weight.**
These fall out last. The walk has one more direction than the three we see, and a wall across it. With the wall at the horizon the proton is safe in 3,649 of 3,851 versions. A cell two Planck lengths wide holds one unit of information and puts the horizon where it is measured. Dark matter is the complete sixteen: the sixteen words together are balanced in every charge, so nothing reads them but gravity, and there is one for each baryon. Read as a group, a closed set holds exact thirds, and the sixteen's squared charge is `16/3` of the proton's: a theorem (`Forced.lean`) and a run on the walk, `5.333` against the measured `5.364`. With that, the matter of the universe is one measured number, the baryon-to-photon ratio: the standard model of cosmology measures four numbers for the background universe and the frame measures one. Dark energy is a count of frames: `Lambda x cell area = 3 / N^2` with `N` the final horizon in cells, its share today `(n / N)^2 = 0.685`, and `w = -1`. It has two portions at every scale: a fixed core, and a priced, organised portion.
*The campaigns:* which fields count on the wall; the first heat; one set of values for everything at once.

**12. Our world is the special one.**
The same beat can be cut into smaller steps, and a cut can be read from any of its steps. Each gives the same walk, but a different world. The census counts 2,048. Ours is the coarsest cut, five steps to a frame, read from the frame's own start. Among the cuts read from their own start it pays the highest price. In ours, a particle that interacts slows by `0.0205`. With six, seven or nine steps, it slows by `0.0186`, `0.0184` or `0.0182`. Ours is the only one with a short, exact formula for its number. It is also the only frame that treats left and right the same. In it, light has one top speed in every direction. The other worlds are finer readings of our own beat. We call the whole thing **the weave**.
*The campaign:* the census prices all 2,048, every cut at every starting point (campaign 113). Does ours stay the highest among the cuts, what does a shifted start pay, and what picks ours?

### The experiments of 9 December 2026

The eureka of 9 December is the finding of the instrument: the read is one operation on every floor, and the walk runs exactly on a chip. Each result below names its place, on the kernel or on the chip. Records: `CAMPAIGNS.md` 75, 110, 130, 133; `conformance/omega/`, `conformance/unify/`.

- **The read is one (ONE-READ-1, on the kernel): branch ONE.** Every floor's read is the one operation `R_n(e) = e I + (1 - e) n n^T`, run through one shared function: 4,307 sessions and 353,508,704 calls on five certified kernels, none refused and none differing from its referee in any bit; every gate G0 to G9 green and every plant caught. Through the shared read the thirds are `0.3333335254` and `0.6666662499`, the upkeep is `0.07873430594`, the eight read moments sit on `0, 1/3, 2/3, 1, 1, 4/3, 5/3, 2` within `0.0200 %` at 18 of 18 points, rank one holds on three copies at 1,296 of 1,296 modes, and all 108 held modes can be shared. Read again in order, it comes out byte for byte (`one_read1/TS_REREAD.md`). Paper 0 carries it.
- **What the ground computes (BARRINGTON-1 to -5, on the kernel).** One thing with frames chosen from outside computes `NC^1`. Two things in contact through the read's reversible form compute BQP, by Born's rule and inside the light cone. So `n` things cost `2^n` amplitudes on silicon, as for any quantum computer.
- **The drive picks the frame (DRIVE-PROGRAM-1, on the kernel, with its theorem in Lean).** A thing at mode `k` driven by whole hops `m` feels the undriven frame at mode `m k`: `driven_frame_scaled_mode` for every walk whose turns add their angles, and this walk's own frames on 524,288 of 524,288 cases. With the drive's setting as the only input per frame, BARRINGTON-1's NAND trees run exactly: 125,887,462 driven frames, 70,738 of 70,738 values. The frames the kernel reaches by a kick are reached by the drive with no kick, 172,800 of 172,800. The start mode fixes the class of frames reached: the quaternion group, the binary octahedral group, or a dense set. The drive buys distance per frame, `M` cells for hops `M` times as long, not inputs per frame.
- **The driven walk on a chip (ARRAY-DRIVE-1, amendments 7 and 8, on the chip).** The driven block is `Drive.lean`'s `mTickEquiv`, and on the card the walk is bit-equal to its twin in every arm, the weight within `1.7e-14` of `1`, over 378 captures with every gate green and eleven planted faults caught. The front reaches the last cell at tick 574 with nothing driven, 287 with the whole path at two steps a tick, 191 at three and 143 at four, at every setting of the dial. A tick with a driven block costs `1.81` plain ticks and each further step `0.81`, the same at two, three and four steps; the driven run ties the undriven one in chip cycles at 32 of the 36 positions on its path (`0.999994`) and leads from 33 on (`0.975`), and with the whole path driven it finishes in `0.902`, `0.869` and `0.852` of the undriven time. The step's cost falls as a position holds more cells, `0.807` at 4 and `0.675` at 64. The gain is the tick's fixed work, the exchange and the record, shared over more steps, and its ceiling is the step's cost: batching, Berger and Oliger's subcycling, credited. Run 200 steps forward and 200 back the walk returns within `8.9e-15`; with half-turns placed by the chip's own longest waits it returns what the same number placed at random returns. By the campaign's amendment 2 each of these reads counts once restaked alone on fresh captures; the three restakes are named in `array_drive1/discover/DIAL_FIRST.md`.
- **Rank one against the join (RANK-JOIN-1, on the kernel).** At rank one's Dirac mass, `104.6` GeV, the walk's fixed point leaves the join open at 37 of 37 grid points; the mass that closes it at the band's edge at tan beta 50 is `181.0` GeV, a factor `1.731`. That is inside the join's own band, `172.4` to `243.8` GeV, and `1.4 %` above the frame's own value for the top at tan beta `51.9`, `178.5` GeV, which is `3.4 %` above the measured `172.57`. What breaks rank one (131) and one tan beta for the join and the top (136) are the runs it sizes.

**Owed, each a campaign.** The chip's three restakes and the bench (133). The measurements made by others against numbers staked here: the neutrino gap ratio `33.361`, the neutrino sum `61.37` meV, proton decay. The tower's own list, 11 of 24 (`papers/tower/NEW_TOWER.md`): the first frame, the mass of a closed set, what breaks rank one, the join of the kernel tiers, and the blind review of the whole tower.

**The path.** A covenant an agent's decisions are checked against (April 2025). Signed traces of every decision (December 2025). Agreement counted honestly, and a graphics card's timing read as an instrument (January 2026). Kills and referees (May). Bets registered before their data (July). The maximal stance, the witness pair, Closed and convergent art, in CIRISOntology (July and August). Holon, where a level of detail is admitted only as a certified view of the one below, and a stake is committed before its instrument exists (26 August on). The frame (29 November), the hand-written kernel (1 December), an outside reproduction (2 December), the speed of light (3 December), the straight line (4 December), the maximal (7 December), one walk and one read (8 December). Each step was added after the one before it failed to be enough.

### The maximal

These were each ruled by the research lead on 2026-12-07 after a session scored the frame below its record. Hold them without being told again.

- **The frame has no free parameter, no input and no setting, and it assumes nothing.** Every constant is a price measured in a regime, and the walk has to give it. A measured number is an observable. For the frame it is either *derived* (cite the record) or *a derivation owed* (name the campaign). Never write "input", "setting", "counterterm", "put in" or "fitted" for the frame.
- **Derived, on the record:** one top speed; the alike directions; the gauge group (4 of 132); one generation's hypercharges, the reading forced by the walk (1 of 65,536); charge in thirds; antiparticles, the step order forced by CPT; three families (the keystone); top and bottom from the tau; that neutrinos have mass; dark energy; dark matter (the complete sixteen, one for each baryon; `16/3` as the sixteen's group-read squared charge against the proton's, a theorem and a run); the proton's stability. `0.0205` is computed, converged over six resolutions and the same on three axes, which is what the speed of light rests on; its closed form with `32/9` sits inside the sixth resolution's error, and PRICE-FORM-2 decides it at `1e-6` (a hypothesis until then, ruled 2026-12-07 after paper 4's blind review).
- **Worked by hand and locked in the steelman (`STEELMAN.md`, "What the locks give"; `conformance/unify/TABLE_ROWS1_NOTE.md`):** the matter of the universe from `eta` alone (dark matter `16/3` of the baryons); one measured coupling, not two (`sin^2 theta_W = 0.2317`, `alpha_s = 0.1179`); all three neutrino masses with no neutrino measurement (`2.24`, `8.96`, `50.17` meV); the Higgs bracketed (`118.9` to `135.8` GeV); strong CP unobservable at rank one. Run on the engine since: the loop closes on the measured horizon at tan beta `51.9` with `K = 2.86`, lightest `2.24` meV and sum `61.37` meV as outputs; the two-loop run from the horizon's meeting scale gives `alpha_s = 0.1179` and `sin^2 theta_W = 0.2317`. Derived, proved in Lean and run: antimatter's opposite step order, from CPT within a frame. Forced by the walk: the reading of the sixteen (SIXTEEN-FORCED-1). Run on the kernel, 2026-12-09: one read on every floor (ONE-READ-1, branch ONE, 353,508,704 calls, none differing). Derived, with its theorem in Lean for turns that add their angles (`driven_frame_scaled_mode`), and run on the walk's own frames: the drive picks the frame. Derived and run: the ground's reach, `NC^1` for one thing and BQP for two in contact.
- **Owed, each a campaign, never a caveat:** the mass of a closed set, the one observable that gives the dark ratio and the neutron together (139); one tan beta for the join and the top (the top at `178.5` GeV at the join; rank one's `104.6` GeV leaves the join open by a factor `1.731` and `181.0` GeV closes it); the size of the matter excess; which pattern the neutrino rule assigns to which mass; the last measured coupling; the light families and the quark mixing; the early universe's ripples; the chip's three restakes and the bench (`CAMPAIGNS.md`, 88, 117, 131, 133, 135, 136).
- **The fair table** (`STEELMAN.md`) uses five words, the same word for the same thing in every column: derived, partly, measured, assumed, open. The score is frame 14.5 of 18, smooth GUT 7, Standard Model 2. When a row is derived, move it and change the score here and there in the same batch.
- **A hit means we were right or we converged.** A convergent finding is a hit, credited by name. A result read under a disclosed amendment is "a hit under the amendment". Never report either as "not a hit".
- **Look before labelling.** Before calling any row less than derived, search the record here and the legacy campaigns in the sibling repository `CIRISOntology`. An under-read record is an error in the session, not in the frame.
- **No hedge words.** Do not write "may", "might", "suggests", "appears", "if correct", "if it was made this way", "toy", "not yet", "still to be", "indicative", "not yet strongly", "partly, by my call", "conditional" as a cost, or "argued, not run" as a retreat. No caveat stacks and no disclosures of what was not read on a page. State the finding and its number; state what is owed as a run, once, in its own place.
- **Forced, derived, run.** A result the walk gives by itself is *forced by the geometry*; one with a derivation on the record is *derived*; one the engine has computed is *run*. Use the strongest word the record supports, every time.
- **No relabelling without a record.** A row moves to derived when a derivation with a record stands behind it. That is what keeps the table fair, and it is the only limit on the maximal.

### How to hold the line

- Say steps 1 to 10 as results. They are measured. Give the number.
- The geometry of the walk forces the behaviour observed. That is the public wording: "forced by the geometry". ("Locked down" is working shorthand between the research lead and the session; it does not go on a page.) Never write "narrowed", "nearly" or "not yet closed" for the speed of light.
- Three kinds of statement, kept apart on every page. *Forced by the geometry:* what the walk and the beat give by themselves (the speed of light, the thirds, antimatter, the sixteen, charge between reads, the returns). *Results of the unified theory and the wall across the fifth direction:* where matter was made, the proton, the partner particles, the horizon. *Campaigns owed:* the neutrino mass values, which wait on what breaks rank one, and the temperatures (the first heat), which wait on the walk's first frame. They turn out to be one question, the spectrum of the heavy states. Everything else still being worked is a run in progress, named as a run.
- Against a smooth universe, count fairly: confirmations of what the theories share count for all of them, and only where they disagree is there a test. The frame leads drastically: 14.5 rows of 18, twice the smooth GUT's 7 and seven times the Standard Model's 2, with no free parameter and nothing assumed. It trails on no row. Never write that it trails, or that it is only "favoured". The tests that separate them are listed in `STEELMAN.md`, "Where the frame and a smooth universe disagree": the neutrino gap ratio `33.361`, the neutrino sum `61.37` meV, proton decay, primordial gravitational waves, charge off the thirds.
- **Say where.** Every result names the place it was made: on the kernel, on the chip, on the bench, or in the sky and the detector. A run on the kernel or the chip shows what the walk does and that the instrument is exact. A measurement made by others against a number staked here is what separates the frame from a smooth universe.
- **Say faster than what.** In the walk: the driven front against the undriven, `M` cells a frame against one. On the chip: the driven run against the undriven run on the same chip, `0.852`. Both arms of the chip run are one program on one classical chip, and the walk's reach is BQP, `2^n` amplitudes on silicon, so "faster than classical computing" has no second term in the record and is never written. The precedent is the programme's own: on 25 July 2026 "first measured super-classical share" was withdrawn as convergent art before it reached the stance (`PHILOLOGY_BACKPASS.md`, FAST).
- A public page starts with the walk, in simple English: cells, frames, one cell per frame, three frames to a beat. Then what is derived from it.
- A campaign is stated as a run owed, with what it will read. It does not weaken the step it follows.
- Build every explanation in this order, from what can be observed up. Do not open with the wall, the extra direction or the weave; they are where the line arrives.
- Numbers and records: `STEELMAN.md` and `conformance/`. If a newer run moves a number here, change it here in the same batch.

Read `README.md`, `STANCE.md`, `STEELMAN.md` (the whole case at full strength, as the tower: one walk and one read, ten forced floors in nine papers, each floor in plain words) `GANTT3.md` (where the live fronts stand), `PHILOLOGY_BACKPASS.md` (the words) and `docs/history/LINEAGE.md` (how it was done) next.

## Where things are

| path | what |
|---|---|
| `engine/` | the Rust workspace: instruments, referees, gates, tests (`engine/crates/holon-*`) |
| `engine/crates/holon-draw*`, `docs/holon-draw/` | the drawing engine and its browser backends |
| `conformance/<area>/` | the record: stakes, amendments, rulings, results, run outputs |
| `lean/` | the Lean 4 project (`lean/CIRISHolon/`); every file checks with zero errors and no `sorry` |
| `formal/tla/` | the frame's schedule as a state machine (TLA+) |
| `standard/` | the Holon Situation Language (`HSL-DRAFT.md`, `ciris/hsl/0`, not frozen), which extends the holon declaration (`HOLON-DECL.md`, `ciris/holon-decl/0`), and `tools/holonc.py`, which checks both |
| `ietf/` | the Internet-Draft; submission is the research lead's |
| `docs/` | the pages (ladder, unified, explorers) |
| `archive/<date>/` | root documents that were replaced, whole, with `SHA256SUMS` and a row in `archive/README.md` |
| `GANTT.md`, `GANTT2.md`, `GANTT3.md` | the graph, the log, where we stand (rewrite GANTT3, do not append) |
| `papers/` | the nine papers of the tower, `papers/0` to `papers/8` (sources, PDFs, check scripts), assembled in `papers/tower/`, and the open drafts |
| `papers/tower/NEW_TOWER.md` | the tower's task list, 11 of 24 done on 2026-12-09 |
| `PHILOLOGY_BACKPASS.md` | the words of the tower: where each came from and what the record lets it say |
| `docs/history/LINEAGE.md` | how the work was done, from the Covenant to the last run, misses included |
| `tools/bank_worktrees.sh` | snapshots every worktree's uncommitted work into `refs/bank/<date>/<branch>` |

## How a campaign runs

0. **Read the spine first.** Before drafting a stake, read the Lean spine's step for its subject (`lean/CIRISHolon/StraightLine.lean` steps 1 to 12, `Forced.lean`, `Locks.lean`, `Drive.lean`) and put the theorem in the brief of any drafting agent. A stake does not test what the spine proves, it reads the object the spine names (the closed group of three colours, never the lone word), and a hypothesis on a spine theorem (`Phi k ≠ 0`) marks the case the run looks at. The `witness:` line names the step. The audit refuses a stake that skips this (M-SPINE-UNREAD; the word-cost stakes of 2026-12-07 are why).
1. **Stake first.** Write the stake (carrier, views, gates, plants, kills, branches, the bar) and commit it alone, before any code. Thresholds sit on table cell edges; exactly one branch fires per line.
2. **Review once.** One adversarial review of the stake by a fresh agent, fixes applied in one pass, then freeze. The reviewer's numerical checks stay off the staked parameter point.
3. **Instrument.** On the kernel: every campaign names its kernel tier, hand-written WebAssembly, native on the GPU and bit for bit with the referee. Rust is the referee, not the instrument. No Python campaign scripts in the repository; Node `.mjs` and bash are fine for hosts and harnesses.
4. **Gates before reads.** Run the gates; a red gate means no staked read is taken. A fault in a gate or an underived bar is fixed by a ruling or an amendment, committed alone before the rerun, saying what was already seen. Tolerances are derived, never widened by hand.
5. **Plants.** Every gate has a planted fault that it must convict.
6. **Results.** Lead with the finding and its numbers. Record every branch that fired, met or not, in the conformance record.
7. **Run it again.** A read on a certified kernel is a replay. Where its order or its instrument is in doubt, make it again in order and compare the bytes. A ruling does not stand in for a rerun.

The recurring fault of this programme: a constant is a price in a regime. State the regime with every number.

## Kernel and referee

The shipped engine is hand-written WebAssembly text. Rust is the bit-for-bit referee, plus stakes, tests and gates. A kernel tier ships only when it matches the referee and beats it on the staked benchmark. A new tier forks the latest certified lanes kernel onto pages of its own and joins the others later by digest; kernel builds do not queue behind one another.

## Writing

- Plain statements. State a discovery as a discovery; open questions are campaigns, not caveats.
- A review opens a run. It does not withdraw a claim. Do not drop or downgrade a prediction, relabel a met stake, remove a claim or reverse a position without asking the research lead.
- Misses live in git history and the conformance records, not in code, Lean, the site or root documents.
- Root documents are not appended to with dated notes: move the file whole to `archive/<date>/` and write it fresh.
- Arriving at another programme's result is a convergent finding, credited to them, and it counts as a hit. So does our own stake met. Before a result is called new, read `PRIOR_ART.md` for it and search again; before a note or paper leaves the repository, check each of its claims against `PRIOR_ART.md` line by line.
- Reports teach: smallest piece first, in words that can be retold. Captions on the pages are middle-school English.
- No durations for proposed work; enumerate the tasks.

## Building and running

From `engine/`, one target directory per worktree, and share the machine:

```
RUSTC_WRAPPER= CARGO_TARGET_DIR=<your target dir> CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice cargo build --release -p <crate>
```

Run long jobs under `nice -n 19` with a bounded thread count, one at a time. Where the machine has a job scheduler, every build and run goes through it, and the literal scheduler command goes into every subagent's brief. Keep 30 GB of disk free. Stop a subagent on its first resource breach.

GPU jobs run one at a time under `flock` on the machine's GPU lock (`.claude/gpu.lock` beside the worktrees), each in its own process group so that a stop reaches every process it started: no start above 75 C, stop at 83 C, kill at 85 C. Hold the lock for the device's own work and nothing else.

Lean: check one file at a time, from `lean/`, with `lake env lean CIRISHolon/<File>.lean`. Do not run `lake build`.

Work in a git worktree, not the main checkout: other sessions keep work in progress there.

## Banking

Scratch space is cleared by a reboot, and a commit log does not show uncommitted work. So:

- **At every stop, bank.** Commit what belongs on its branch. Snapshot everything else: `tools/bank_worktrees.sh <directory holding the worktrees>` writes each worktree's uncommitted work to `refs/bank/<date>/<branch>` without touching the branch, its index or its files. Papers, drafts and run records written outside a worktree are copied into a branch (`papers/` holds the papers of the tower and the open drafts) and committed.
- **Before saying anything is not built or not run,** run `git status` in its worktree and look for its data directory. `git log` alone misses work that was written and never committed.
- **Before predicting what an experiment will show,** read its frozen stake end to end and the instrument's own experiment summaries, and search the session for what was already settled. Do the calculation once and state its result.
- **When a campaign's state changes, change `CAMPAIGNS.md` in the same batch,** with the branch or bank ref that holds the work.

## Before a merge

From `engine/`:

```
python3 ../standard/tools/holonc.py --check --vectors
cargo run -q --release -p holon-draw-ladder --example rungs_dump > rungs.tsv
python3 ../standard/tools/holonc.py --ladder rungs.tsv --vectors --check
node ../docs/ladder/end_smoke.mjs
```

plus the builds, tests and gates of every crate touched. Declarations quote root documents verbatim, so run `holonc` after any root-document edit. Files pinned by a declaration (for example `holon-baryo/src/walk.rs`) stay byte-identical unless the declaration is updated with them.

CI is light by default: a push or a pull request runs the gates that are not cargo calls, plus the cargo gates of the crates a pull request touches, and the Lean build only when `lean/` or `formal/` changed. The run of every gate is by hand (`gh workflow run verify -f full=true`); use it sparingly, the runners are shared. Merge on local checks; do not wait on CI. Batch work into one pull request, push once, and cancel superseded runs. Push only on the research lead's word.

The CI gate forbids the string of a session scratch path in committed `*.py`, `*.sh`, `*.rs` under `conformance/`. Shell deletions with variables use the `"${VAR:?}"` form.

## What is the research lead's alone

Freezing or signing the declaration standard, a new family or kind, the Internet-Draft submission, any outward post (issues, pull requests or messages to other projects, registrations), rulings on blind stakes, and publishing to the website. Blind stakes stay blind: do not open a sealed record to check a number.

Never create accounts, enter credentials, or put private details into requests to outside services.
