# BUILD MODE

How this programme builds a capability once the question behind it is answered, as it was run on the water cube on
2026-12-22 and 2026-12-23. One document for a person or an agent who has to run it. `PROCESS.md` is how the programme
finds things out; this is how it builds what it has found. The research lead ruled it on 2026-12-23: "We can stop
pre-registering stakes etc... since we know it works, we are in build mode." `CLAUDE.md`, "How a build runs", is the
rule in six lines. This file is the rule with its reasons, its tools and their commands.

## 1. What it is for

A study asks a question nobody has answered, so it writes down what each answer will mean before it looks. A build
makes a thing whose question is answered: the record already holds the result the thing stands on, and what is left
is to make it exactly and to show that what was made is what was meant. In a build the stake, its freeze, its
declared branches and its amendments protect nothing. Every instrument that catches a fault is kept.

**The line between the two.** Work is a build when every number the capability rests on is on the record with its
regime. The kernel's water reached that line over five staked tiers:

| tier | what its run read | record |
|---|---|---|
| S5a | rigid water and its fluid element stand in the kernel; the kernel regenerates the banked slab, 146 of 146 lines | `engine/kernel/S5_RESULTS.md` |
| S5b | the fluid element's framed run ends in frame 59, and the staked ratio does not reach 1.0 in the 58 frames before it | `engine/kernel/S5B_RESULTS.md` |
| S5r | under the law between coarse elements the framed liquid runs its 512 frames and returns what it borrowed | `engine/kernel/S5R_RESULTS.md` |
| S5m | the element of elements on 1,296 molecules: every gate green | `engine/kernel/S5M_RESULTS.md` |
| S5w | the window placed anywhere on a cube 1,578.6 m across: every gate green, the kernel equal to its referee at the first run of its first text | `engine/kernel/S5W_RESULTS.md` |

S5b's run read an outcome that is neither of its stake's first two branches to the letter, and the ruling on it is
the research lead's. S5r's run answered the question that outcome opened. Those two were studies. S5m's and S5w's
runs read every gate green, and the ruling followed S5w's.

A number nobody has read is named in the brief as a first measurement and keeps a bar written before its run
(rule 8). A question whose answer nobody knows is a campaign under `PROCESS.md`, on the research lead's word.

## 2. The brief

One file a capability, in `engine/kernel/briefs/`, shown to the research lead before any code and edited in place as
the build learns. Git holds its history. `engine/kernel/briefs/CLOCK.md` is the first. Seven parts:

| part | holds |
|---|---|
| 1. What it does | the capability in a paragraph, its demo, its exports, and what is not in it |
| 2. Basis and justification | each recorded result and each theorem of the spine it stands on, with its number and its place; the constants and where each comes from; the arithmetic that sizes it |
| 3. Choices made here | each decision the record does not force, with its reason, for the research lead to overrule |
| 4. Build, precisely | the module and its memory; every word of state; the law as the order of its operations, each rounding named; every refusal and its code; the scripts the tests run; what the referee is |
| 5. Done when | the tests, each with the condition under which it is green; the planted faults |
| 6. First measurements | each number nobody has read: the estimate, its bar, and what is built if the bar is missed |
| 7. Tasks | the list, with no durations |

Part 4 is what a stake's contract was. It is written so that two authors who do not speak produce the same bits. The
fold's kernel, written by hand from such a text, equalled the referee after 4,690 calls at its first run.

## 3. The steps

| step | done when | the fold's files, as the worked example |
|---|---|---|
| 1. **Brief** | the research lead has it | (the fold was the last tier under a stake: `engine/SCAFFOLD.md` §15.8, `SPEC_S5.md` Amendment 26) |
| 2. **Referee**: Rust, the capability on structures of its own, its scripts, and a test file that checks it against things it does not compute the same way | that test file is green and every earlier pin file, written again, is byte-unchanged | `engine/crates/holon-kernel-ref/src/water5/walk.rs`, `src/water5w.rs`, `tests/kernel5w_ref.rs` |
| 3. **Pins**: the referee's values after every call of every script | one JSON file, a file that says what each field is, and a digest file that holds the pins and the module | `examples/pin5w.rs`, `engine/kernel/pins5w.json`, `PINS5W_SHAPE.md`, `pins5w.sha256` |
| 4. **Kernel**: hand-written WebAssembly text, one fragment a capability on the unchanged fragments under it | the build prints the module's bytes, its imports (0) and its digest | `engine/kernel/src_s5w/9c_walk5.wat` (50 functions, 5,277 bytes of code), `src_s5w/00_memory.wat`, `build_s5w.sh`, `kernel_s5w.wasm` |
| 5. **Gate**: one Node program that prints a line a test and a last line with the count | every test green, twice, with every line equal across the two runs but the cost's | `engine/kernel/gate5w.mjs`, `step_time5w.mjs` |
| 6. **Planted faults**: one Node program; each fault is an edit of the kernel's text that matches exactly once, built into a module of its own and read by the whole gate | every fault is caught | `engine/kernel/plants5w.mjs`, 23 faults |
| 7. **Ship**: in one batch the results file, the register's statement, `CAMPAIGNS.md` and the CI block; then a pull request to main on the research lead's word | the checks of `CLAUDE.md`, "Before a merge", are green | `engine/kernel/S5W_RESULTS.md`, `standard/registry/kernel.water_walk.json`, the S5w block of `engine/ci-gates.sh` |

## 4. The rules

Each with the incident behind it.

1. The referee is written first and says what the bits are; the kernel equals it after every call, with no
   tolerance. Because a tolerance passes a wrong order of operations and a bit does not: the kernels of S5r, S5m and
   S5w equal their referees after 3,350, 7,277 and 4,690 calls.
2. Earlier pins stay byte for byte, and each gate reads the older modules' digests. Because every tier shares its
   text with the tiers under it: the fold's module is the S5 text unchanged and one fragment more.
3. Every test has a planted fault, and a plant that nothing catches is a missing test. Because S5m's plants found two
   faults under which the gate itself ended with no verdict, and the fold's found one fault, the bank's key compared
   on 32 bits, that changed no reading until the kernel's text looked the key up where the contract's words put it.
4. A plant is caught when any test is red. No list of gates is derived for it beforehand. Because S5a's first lists
   were wrong for ten of 35 plants and the fold's for one of 23, and in both runs every fault was caught: a list
   grades a forecast of the gate, and a red gate is the catch.
5. The gate forms each invariant again in its own whole numbers. Because pins that equal a wrong referee are green:
   the fold's counts close in 1,352 sums the gate adds itself, the cube reading `16·3^77` at every read.
6. A tolerance is derived from the run's own terms, never tuned. Because a bar set by hand is set from the look:
   S5m's bound on the frame's work is derived by the referee from the run's own terms, 6.497e-6 kJ/mol at the
   smallest, against a largest reading of 7.276e-11.
7. A cost is the median of five processes, each a process of its own, with nothing else of the session's running,
   against the brief's budget. Because S5m's cost was first timed on a shared machine at 1.27 to 3.96 ms a step
   against 5.12 to 7.26, and the reference alone read 5.20 to 5.31 ms on one day and 5.65 to 7.67 on the next.
8. A first measurement keeps its bar, written in the brief before the run, with what is built if it is missed.
   Because a number nobody has read is a question, and a bar written after the look grades the look
   (`M-BAR-FROM-THE-READ`).
9. What a build changes after a run is said in its results, in a section of its own. Because that sentence is what
   an amendment was for, and it is the one thing a brief edited in place does not show a reader.
10. A results file leads with the finding and its number and ends with what is not claimed. Because a constant is a
    price in a regime.
11. Ship in one batch, the tooling with it. Because a tier that is read and is not in the register, the CI and
    `CAMPAIGNS.md` does not exist for the next session.

The rules of `CLAUDE.md` hold unchanged: the kernel is hand-written WebAssembly and Rust is its referee; no Python
campaign script is committed; no hedge words; the research lead decides.

## 5. The tools

From `engine/` unless a row says otherwise. The names are the fold's; a capability has its own.

| tool | command | reads or writes |
|---|---|---|
| the referee's tests | `cargo test --release -p holon-kernel-ref --test kernel5w_ref` | the referee against the unfolded run, the earlier pins unmoved, a reading with teeth |
| the pins | `cargo run --release -p holon-kernel-ref --example pin5w` | writes `kernel/pins5w.json`; with `-- --print` it writes nothing |
| the digests | `cd kernel && sha256sum -c pins5w.sha256` | the pins and the module are the committed bytes |
| the kernel's build | `cd kernel && bash build_s5w.sh` | writes `kernel_s5w.wasm`, or the path it is given; prints `size_bytes=`, `imports=`, `sha256=` |
| the gate | `cd kernel && node gate5w.mjs` | `S5w kernel gates: 9/9`; with `--no-cost` the cost is not read and the last line says so |
| the cost alone | `cd kernel && node step_time5w.mjs` | milliseconds a step of one process; the gate runs it five times beside the referee's |
| the planted faults | `cd kernel && node plants5w.mjs` | builds each planted module, runs the gate on it, prints the tests it turns red; `--build-only` checks that every edit matches once |
| the register | `python3 ../standard/tools/holonc.py --check --vectors` | every statement of `standard/registry/` against the files it quotes; `--write` makes `standard/HOLONS.md` and `standard/rows/claims.json` again |
| the CI gates | `bash ci-gates.sh` | every gate; a capability's block rewrites its pins, checks the digests and runs its gate with `--no-cost` |
| the platform's files | `../tools/regen_platform_files.sh OUT` | the pin tables on the reference platform |
| the frozen stakes of the study tiers | `cd kernel/stakes && bash check.sh` | each frozen file is its commit's text; a build adds nothing here |

**The register.** A capability is one statement, `standard/registry/<id>.json`, in the Holon Situation Language
(`standard/HSL-DRAFT.md`): what it carries, the holon under it, its reads, each with a budget, and a certificate for
each read. A certificate's evidence is a sentence quoted from the results file, with that file's digest, and the
whole message of the CI gate. `holonc` refuses a statement whose quote is not in the file it names or whose gate is
not in `engine/ci-gates.sh`, so a results file a statement quotes stays byte-identical or the statement is written
again with it. A build's statement names no stake: a certificate's `stake` is optional, and `kernel.water` holds
without one. The kernel's water is four such statements (`kernel.water`, `kernel.water_rule`, `kernel.water_ground`,
`kernel.water_walk`) and the three stakes of its study tiers.

## 6. What study built, and what a build does with it

| instrument | what it did in the five tiers | in a build |
|---|---|---|
| the referee, the pins and the gate by bits | the kernel equal to the referee at every pinned value of every tier; in S5b the kernel traps in the frame the referee names | whole |
| planted faults | 105 of 105 caught (36, 12, 12, 22, 23); a fault of a gate found (S5m); a reading with no test found (S5w) | kept; the lists are dropped (rule 4) |
| the gate's own arithmetic | the fold's 1,352 sums; S5m's pairs, each returned with the energy it left with, by bits | kept |
| the contract (`SPEC_S5.md` and its 29 amendments) | precise enough that a hand-written kernel was equal at its first run | part 4 of the brief |
| the spine in Lean | the stacking condition `hi.step = lo.rate` (`lean/CIRISHolon/Tier.lean`, `stack`), exact counts across levels (`ScenePopulation.lean`, `pop_comp`), errors that add under a step that does not expand (`Budget.lean`, `horizonBudget_le_of_nonexpansive`), the step's count of divisions and square roots (`engine/kernel/S5_STEP_BOUND.lean`) | part 2 of the brief: a design is sized by a theorem before it is written |
| the cost's protocol | S5m's framed step 1.15 to 1.32 ms against the reference's 5.20 to 5.31; the fold's 0.78 and 0.97 against 6.96 and 6.67 | kept, against the brief's budget in place of a staked sign |
| the CI block and the digest file | one block a tier, each reading the committed module against pins the referee writes again | one block a capability |
| the register | four holons and three stakes | one holon a capability, no stake |

## 7. What is retired, and what covers what it protected

| retired | what it protected | what covers that in a build |
|---|---|---|
| the stake, committed alone before any code | a result's meaning chosen after the look | the question is answered on the record before the build starts; a first measurement keeps its bar (rule 8) |
| the freeze and its digest | a stake's text changed after the look | a brief is a design and claims nothing about nature; git holds what it said and when |
| declared branches | a result read into a story | "done when": a test is green or it is red |
| an amendment committed alone before a rerun, with what was seen | a criterion changed without a word | the results say what the build changed after a run (rule 9) |
| a list of gates for each plant | a fault caught by accident | the fault is caught or it is not (rule 4) |

What a build gives up, said once: a brief's test can be changed after a run and only git and rule 9 show it. The
research lead reads the results; a second reader of each record is owed as before.

## 8. Where a build hands back to study

- A first measurement misses its bar and the miss is no fault of the build: that is a finding. It goes to the
  research lead, and it is a campaign if it opens a question.
- A capability needs a constant the record does not hold. The clock runs on a declared row of real water's values
  until the model's own row is measured; that measurement is a brief of its own with a bar on every number.
- Blind stakes stay blind. Nothing here reads one.
- What is the research lead's alone is unchanged (`CLAUDE.md`): freezing a standard, outward posts, rulings,
  publishing, a merge to main.

## 9. What a study can take from it

Four of these instruments do not depend on the mode. A study's instrument can use them as they stand.

1. **A referee by bits.** Where the arithmetic is exact or its order is fixed, write the instrument's contract so that
   a second author produces the same bits, and gate on equality after every call. Whether the instrument is right
   stops being a matter for review.
2. **Every gate with a plant, read by the whole gate.** A plant is built into a copy of the instrument and the whole
   gate is run on it. A plant that nothing catches is a missing test, found before the staked run.
3. **The gate's own arithmetic.** An invariant is formed again by the gate in whole numbers, apart from the pins.
4. **The cost's protocol.** Five processes in turn, each alone, the medians read, on a machine with nothing else of
   the session's running.

## 10. The record so far

**The fold** is the last tier built under a stake and the first whose record is written this way
(`engine/kernel/S5W_RESULTS.md`). The window of 1,296 molecules stands anywhere on a cube 1,578.6 m across and
`16·3^77` molecules: the far corner's bits are the origin's, an excursion and its return leave no bit, and the counts
of 26 levels close in whole numbers. Nine gates are green on two runs; 23 of 23 planted faults are caught; a framed
step reads 0.78 and 0.97 ms against the reference's 6.96 and 6.67 ms on the same molecules.

**The coarse clock** is the first capability built from a brief with no stake (`engine/kernel/S5T_RESULTS.md`;
`engine/kernel/briefs/CLOCK.md`). Every composite of the cube above the window holds one 64-bit integer of energy and
steps on its own level's tick; ordinary ice is read from the energy. The ledger closes to the unit after each of 369
calls, the error halves with the tick, a freezing front stands within 0.054 of a composite of Neumann's solution, and
the kernel equals the referee by bits after 398 calls. Eight tests are green on two runs; 19 of 19 planted faults are
caught. A view 330 µm across at level 11, with the cube around it, steps in 10.53 and 10.37 µs a tick against the
tick's own 97.4 µs of the water's time. Its bar was real time on that view.

**The phases** are the second (`engine/kernel/S5P_RESULTS.md`; `engine/kernel/briefs/PHASES.md`). A composite's
temperature, its pressure, its phases and the share of each are one read from its volume and its energy, on a sheet
of real water's published values over steam, the liquid and six ices (`engine/kernel/sheet5.bin`). The kernel equals
the referee by bits after 1,102,876 calls of 12 scripts, and the sheet's temperature stands within 0.095 K of
IAPWS-95's at the middle of 27,708 elements. Eight tests are green on two runs; 41 of 41 planted faults are caught.
A read takes 32.7 and 32.5 ns against a bar of 48 ns, on records drawn from a pool of 1,024 elements; on records
drawn from the whole sheet it takes 78 to 80 ns, and which of the two the bar is read on is the research lead's. The
first run of the planted faults caught 29 of 35. Each of the six it left was a missing test, and the scripts gained
the reads that catch them.

**The flow** is the third (`engine/kernel/S5F_RESULTS.md`; `engine/kernel/briefs/FLOW.md`). A composite's mass and
energy and each face's momentum are 64-bit integers, and every change takes one integer from one place and puts it
in another or books it to a named account. Five ledgers, of mass, of energy and of the three momenta, are 0 after
each of 12,352,826 calls of 37 scripts, and the kernel equals the referee by bits at each of 354 records. A pushed
pool swings at the wave theory's period, 1.04% under at 9 composites a side and 0.42% under at 15. The pool freezes
from a cold top, melts and boils over a hot floor, stands at the triple point within 0.183 K, and turns to ice VI,
to ice VII and to one fluid under the medium's pressure. Thirteen of fourteen tests are green on two runs; 68 of 68
planted faults are caught. The fourteenth, the cost, is red and keeps its bar, real time at 27 composites a side:
still water and waves run in 0.67 to 0.76 of the water's time, and the other seven scripts run 1.04 to 2.01 times
over it, up to 2.95 times in a window of 10 s. At 18 a side all nine run under it, and the cube's side on the page
is the research lead's. The first run of the planted faults caught 62 of 67. Each of the five it left was a missing
test, and three short scripts and three calls of `refuse` catch them.

**What makes the cube ready for its page** is the research lead's word of 2026-12-23: waves that crest, steam that
forms, the triple point's dynamics and the dense ices. The clock carries heat and ordinary ice. Each of the four needs
what the clock leaves out: the mass of a composite, its momentum and its pressure. The flow carries the three, and
its scenes are the four; its waves swing and do not overturn. Under the weight of its own
2,104.8 m of water at Earth's gravity the cube's floor stands at 20.6 MPa; the first dense ice, ice III, forms at
208.6 MPa, ice VI at 632 MPa and ice VII at 2,216 MPa, so the dense ices need a load that the scene declares.

**The queue**, a brief each:

1. The phases: a composite's phase, temperature and pressure read from its energy and its volume, over steam, water,
   ordinary ice and the dense ices, on the published equations of state. It gives the dense ices under a declared
   load and the triple point as a region with three phases in it. Built: `engine/kernel/S5P_RESULTS.md`.
2. The flow: mass and momentum moved between composites by integer fluxes under gravity, on the fluid element's own
   chart (the density in the composite, the momentum on its faces; `TIERS.md`), with the pressure of 1. It gives
   waves, steam that rises, and water that boils until it freezes when its vapour is pumped away. Built:
   `engine/kernel/S5F_RESULTS.md`.
3. The page: the cube with those four scenes, moved by the flow's module. Built:
   `engine/kernel/PAGE_RESULTS.md`.
4. The totals and the draw: a composite carried without its members, and molecules drawn for it when the window
   arrives (was campaign 149). Its brief is `engine/kernel/briefs/DRAW.md`. The referee's code is begun and banked
   as a patch that compiles and has never run (`engine/kernel/s5h_runs/begun/`); nothing else of it is built.
5. The allocator's price for each composite (was campaign 151). Its brief is `engine/kernel/briefs/PRICE.md`. The
   referee, its pins, the kernel by hand and the gate are built, and the kernel equals the referee by bits. The
   planted faults, the cost, the first measurement and the results are not made, and it is not shipped.
6. The model's own heat and ice constants, each a first measurement. Its brief is
   `engine/kernel/briefs/BENCH.md`: a bench that lays the kernel's molecules as a column of ice, holds layers of it
   at set temperatures and counts their heat. The bench is built, with its gate and its planted faults, and seven of
   its ten measurements are run (`engine/kernel/S5K_RESULTS.md`). Four of the six constants are read: the two heat
   capacities with their bars held, and the two diffusivities of heat, a finding for the research lead (section 8).
   The melting temperature, the heat of melting and the clock's front on the model's row are not read.
7. The molecule's law from the atom's tier. Its brief is `engine/kernel/briefs/LAW.md`: a bank of laws, and one call
   that lays a record of it into the tables the step reads. Record 0 is TIP3P. Record 1 is the atom's tier's shape,
   its charge and six of its seven columns, reprinted column by column on the engine's 65 dimers. Record 2 adds the
   seventh, charge transfer (`CROSSING.md`). Record 3 is the law grown on the pairs that its own walk visits
   (`GROWN.md`). The kernel's own fit forms the numbers of both. Built: `engine/kernel/S5L_RESULTS.md`,
   `engine/kernel/S5X_RESULTS.md` and `engine/kernel/S5Y_RESULTS.md`. Laws 4 to 7 stand on modules of their own: they
   add what a third water holds (`THIRD.md`; `engine/kernel/S5Z_RESULTS.md`), the wider space (`JOINED.md`;
   `engine/kernel/S5J_RESULTS.md`), the whole liquid's answer (`WHOLE.md`; `engine/kernel/S5U_RESULTS.md`) and a finer
   sight of each neighbour (`FINE.md`; `engine/kernel/S5S_RESULTS.md`). Built below them: the nucleus as a count of
   the hadron's closed sets (`NUCLEUS.md`; `engine/kernel/S3C_RESULTS.md`), and the exact solve of one molecule's
   electrons (`EXACT.md`; `engine/kernel/S4E_RESULTS.md`) and of two molecules at once (`PAIR.md`;
   `engine/kernel/S4P_RESULTS.md`); three molecules by coupled cluster (`THIRD.md`; `engine/kernel/S4T_RESULTS.md`);
   one, two and three in wider spaces (`WIDE.md`, `LIMIT.md`, `ARMS.md`, `DEEP.md`, `NATURAL.md`, `NEXT.md`); and what
   pulls a molecule's arms (`PULLS.md`). Law 7 has its own row and the cube's own sheet, classical and in counts
   (`engine/kernel/S5V_RESULTS.md`, `engine/kernel/COUNTED_RESULTS.md`). What is left beside real water, and the wire
   that closes it, stands in `engine/kernel/DELTAS.md`. The bench of item 6 under record 3 is `ROW.md`, and its six
   constants are read (`engine/kernel/ROW_RESULTS.md`), five with every bar held.
8. Water at the size of a pool, with things, ice, heat at one spot and breaking waves. Its brief is
   `engine/kernel/briefs/SPLASH.md`. Built: `engine/kernel/S8A_RESULTS.md`.

**The page runs the kernel.** `docs/water-cube/` was published on the research lead's word of 2026-12-23 on a
JavaScript prototype of items 1 and 2, ahead of the queue. Since item 3 the page's water is moved by the kernel. It
runs two waters side by side on one module (`engine/kernel/kernel_s6a.wasm`, byte for byte), the flow by the cells'
own beats. One is real water, on the sheet of published values (`engine/kernel/sheet5.bin`). The other is the kernel's
own, on the sheet that its walks of molecules gave under the final law (`docs/water-cube/sheet5v.bin`;
`engine/kernel/S5E_RESULTS.md`), and the page prints where it misses real water. Each cell's mass and energy and each
face's momentum is a whole number, and five ledgers read 0. The flow's module on single ticks
(`engine/kernel/kernel_s5f.wasm`, byte for byte) stands beside the page. Through the page's own controls it gives the
referee's pinned states by bits, and the page's engine is read against it (`engine/kernel/PAGE_RESULTS.md`). Heat
enters and leaves through the cube's six faces alone, each held at a temperature or closed, as the clock's faces are.
In both waters ice grows down from a top face held at 213 K and steam forms at a hot floor. In real water three phases
stand together at 273.16 K under 0.006 atm, and ices VI and VII form under 12,000 and 50,000 atm. The waves slosh and
do not overturn: a cell is 105 m across. The picture draws what the engine holds. It is white where drops, bubbles and
froth throw light back, and the page works out the froth alone, from the engine's speeds. Its zoom runs from the whole
cube to the molecules with no cut. Down to 58 m it is the cube's own engine, drawn closer.
From there to cells of 1.86 nm it is the clock's own module (`engine/kernel/kernel_s5t.wasm`, byte for byte), begun
from the cube's cells and placed one level finer up to 19 times. The last step is a box of 120 to 512 molecules with
every atom in it, started from the clock's finest cell, each phase where a run kept it. The kernel walks the own
water's ice, its liquid and its steam of 13.1 kg/m³ and more under the final law, at classical places
(`engine/kernel/kernel_s5g.wasm`, byte for byte). Its thinner steam and all of real water's molecules are a published
model, TIP4P/2005 (`docs/water-cube/cube-atoms.js`). Nitrogen, oxygen and argon push each other by a law solved from
the electrons in an outside program, on trial (`docs/water-cube/air-law.js`). Water among the air goes by a published
model. What the clock is told, and the hand-down to the molecules, are the page's own, in JavaScript; item 4's is the
kernel's. The flow is a declared model and no result of a walk. The register carries the page as `page.water_cube`,
measured: the pinned states by bits and the ledgers at 0, each read by the page's check on the engine on single ticks.

**A pool takes what is thrown into it.** S8a carries water at the size of a pool, where a cell is 10 cm and not 105
m (`engine/kernel/S8A_RESULTS.md`; `engine/kernel/briefs/SPLASH.md`). What the cube's water leaves out, this water
does: things float and stand in the way, heat goes into one spot, water is poured in and let out, waves curl over,
the water feels its froth, and a die lays each parcel a little off its place. The kernel equals its referee by bits at
432 records of 46 scripts and after every call of 420 steps, on two runs with every line equal; all heat and every
parcel are counted, and 150 of 150 planted faults are caught. A pool of 45,000 parcels takes 2.67 ms a step on one
core at rest, the median of five processes, against a bar of 6 ms, and 4.32 ms with fifteen red-hot balls in it. Its
page is a phone game, `docs/water-game/`, with eight worlds, the Earth, Mars and an ice moon among them, and
thirty-seven dares that scripted fingers meet in the page's test. In one of the worlds planets are parcels of rock and iron that
only their own pull holds together: they stretch, tear, and melt into one. The flow is a declared model and no result of a walk. The register carries the two as
`kernel.water_parcels` and `page.water_game`. Since 2026-12-31 the page plays on S8b (`engine/kernel/S8B_RESULTS.md`;
`engine/kernel/briefs/STUFF.md`), S8a with a stuff under every parcel, in the register as `kernel.stuff_parcels`: in the
garden, the pool and the breaking wave a thing that gets hot enough, or is hit hard enough, melts, burns or breaks as
parcels of its own stuff.

`TIERS.md` fences the cube's dynamics until the rungs beneath certify. The clock stands inside that fence as a
declared model: real water's values in a declared row, the arithmetic exact, and nothing claimed about the derived
water. Items 1 and 2 are built the same way, and whether the fence's words change is the research lead's.
