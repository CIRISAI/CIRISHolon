# The philological backpass: the words of the tower, re-read

Each public word of the tower and of the frame: what the word itself has meant, what the record
supports, and whether the wording stays. Verdicts: KEEP (the word says what the record says), GLOSS
(keep the word, add the sentence that fixes its sense), AMEND (the wording changes). The aim of
this pass is that a reader with no physics can follow each floor of `STEELMAN.md` and say it back.
The record is secular: it says what was written down and what was measured, and takes no position
on why there is a world.

This pass re-reads the words after the runs of 2026-12-09: the read was taken on every floor and
found to be one operation (ONE-READ-1), the drive was shown to pick the walk's frames (a theorem
and a run), and the driven walk and its reverse ran exactly on a chip. It does three things. It
traces how the tower's words entered the record, from the repositories that came before this one.
It adds the words of the drive, of the chip and of the experiment. And it re-reads one word that
ran ahead of its record twice in this programme's history: *faster*, with its cousin
*super-classical*. The earlier backpasses are `archive/2026-12-06/PHILOLOGY_BACKPASS.md`,
`archive/2026-12-08/PHILOLOGY_BACKPASS.md` and `archive/2026-12-09/PHILOLOGY_BACKPASS.md`.

## How the words entered the record

The history is in `docs/history/LINEAGE.md`. This section is about the words only: where each
first occurs in the sense the tower uses, by repository and commit, read from the git histories of
CIRISAgent, RATCHET, coherence-ratchet, CEWP, CEWPOS, CIRISConstitution, CIRISOntology, CIRISKernel
and this repository on 2026-12-09, and checked against the first-use record `CIRISAI/prior-use`. A bare word is older than
its sense in every case; the date is the sense's. Where only the letters were found and the sense
is another, the row says so.

**The words of the method came first, and they came from the agent and from RATCHET.**

| word | first in its sense | what it meant there |
|---|---|---|
| the Covenant | 21 April 2025, `CIRIS-Covenant.github.io@5ac7def` (prior-use) | the text an agent's decisions are checked against |
| Coherence Ratchet | 31 October 2025, `CIRISAgent@5e90974fb` (prior-use) | each new signed act must stay consistent with the history before it |
| kill, referee | May 2026, `RATCHET` and `coherence-ratchet` (`LINEAGE.md`, section 10) | what would end a claim, and who decides |
| prereg | 16 May 2026, `RATCHET@a13c14ca` | a design locked before the run that reads it |
| the registration | 11 July 2026, `coherence-ratchet@6cf2f78` | nine bets deposited before their data |
| the maximal stance | 20 to 22 July 2026, `coherence-ratchet@67463c6` ("married maximal"), `CIRISOntology@f8f9011` ("the machine-checked core of the current maximal stance") | the case held at its strongest, every claim carrying what would kill it |
| convergent art | 25 July 2026, `CIRISOntology@4a89913` | arriving where another programme already stood: credited, and not claimed as new |
| stake before the instrument | 27 August to 2 September 2026, this repository (`@44231dd1`, `@2f389e75`) | the claim committed alone before the thing that tests it exists |

**The object came from CIRISOntology, and it is older than its name.**

| word | first in its sense | what it meant there |
|---|---|---|
| a thing is | 22 July 2026, `CIRISOntology@d214999` | Peirce's three grades: "what a thing is in itself" |
| witness pair | 19 August 2026, `CIRISOntology@b770d72` | two wholes alike in every part and different as wholes, the founding shape |
| walkers | 21 August 2026, `CIRISOntology@029b571` | the weighted walkers of a Monte Carlo run on the GPU; the letters of "the walk", another sense |
| holon | 22 August 2026, `CIRISOntology@1ddcd31` ("Build CIRISHolon Newtonian engine slice") | the engine's unit, a whole that is also a part |
| the weave | 22 August 2026, `CIRISOntology@e4c3ac8` (the treatise *What the World Is*) | the world as a cloth being woven, with its weavers; a moral sense, three months before step 12 gave the word its count of 2,048 |
| frame rate | 23 August 2026, `CIRISOntology@c336af9` | the engine's steps a second, "per holon-step": the frame as a step of a simulation |
| Closed | 24 August 2026, `CIRISOntology@1c883fa` | stepping then summarising equals summarising then stepping |
| the tower | 27 August 2026, this repository `@fd7b3645` | "the exact-ring tower": the rings `Z[zeta]` over powers of two, in which the drive's frames of 9 December are written |
| the maximal reading | 1 September 2026, this repository `@f17c344c` | the engine's contract read at its strongest |

**The chip came from the ossicle.**

| word | first in its sense | what it meant there |
|---|---|---|
| the corridor | 3 January 2026, `RATCHET@eeda6f68` | "the narrow corridor of sustainable coherence" between chaos and rigidity; the front door of coherence-ratchet until July |
| the timing strain gauge | 11 January 2026, `RATCHET@77d4988d`; carried into `coherence-ratchet@8942ac1`, 18 May | "a 128-sensor array measuring kernel timing jitter across" one graphics card's die: the first time the programme read a chip's own timing |
| the ossicle, the array | 10 January 2026, `CIRISOssicle@6d232ad`, `CIRISArray@f4ad779` (prior-use) | coupled oscillators on a GPU read as a timing strain gauge, then arrays of them |
| the oscillators, tested | 11 January 2026, `RATCHET@79a92497` | the same sensor under null tests: a cross-device correlation of `0.97` found to be an artifact of the algorithm and reported so |
| the bench bets | 12 July 2026, `coherence-ratchet` (`LINEAGE.md`, section 5) | three bets passed on a substrate driven by real timing jitter, with the note that they "do not by themselves say anything about cosmology" |
| ARRAY-DRIVE | 6 December 2026, this repository (`@28f36192`, campaign 133) | the walk laid on the array's 38 processor pairs, listening to the same timing |

**The upkeep came from the ledger.**

| word | first in its sense | what it meant there |
|---|---|---|
| the rent | 10 July 2026, `coherence-ratchet@a5beb57` (the ledger law) | "the rent tracks the held stock": what is held is paid for while it is held |
| the rent clause, upkeep | 22 July 2026, `CIRISOntology@8d698d2`, `@d95e432` | a theorem, `Core.Maintenance`; "holding an entry costs continuous upkeep" |
| hold-while-paid | 30 August 2026, `coherence-ratchet@f3c4002` | the bridge to Holon: "upkeep holds a structure's size exactly", and unpaid it decays. Step 7's `7.873 %` a beat is this word with its number |

**The platforms took the word up as it was made.** The whole word *holon* enters CEWPOS on 31 October 2026
(`CEWPOS@245585b`), CEWP on 7 November (`CEWP@b61ba61`) and CIRISKernel on 16 November
(`CIRISKernel@c763ab4`), each naming this repository's engine.

**The walk's words were made here.** The frame as a proposal about the world is of 29 and 30
November 2026; the beat and its one price on three directions of 3 December; the straight line,
"forced by the geometry" and the weave as the last step of 4 December (`@935358bb`, `@f1c4e5b2`);
the maximal as ruled on 7 December (`@ad5f4dc1`); the tower of seven papers on 6 December
(`@c65abac2`) and of one walk and one read on 8 December, with the keep (`@e833d0e0`). On
8 December the walk went back the way the method came: RATCHET's design study for the object a
token's path is builds on "a 1-D quantum walk ... on 601 cells" (`RATCHET@0bb0f097`).

**One word had been here before.** On 25 July 2026 a run in CIRISOntology was written up as the
"first measured super-classical share". The research lead asked for a convergent-art review before
the claim was promoted. The review found the physics in the textbooks (Cerf and Adami 1997;
Horodecki, Oppenheim and Winter 2005; Islam and others 2015; Brydges and others 2019), and the
phrase was withdrawn the same day, before any change to the stance (`CIRISOntology@4a89913`). The
run was kept as what it was: "an end-to-end validation of OUR instrument ... against physics never
in doubt". That sentence is the reading this pass gives the chip runs of 9 December, and the entry
for FAST below applies it.

## The words of the ground: the read

**READ.** Old English *rǣdan*: to counsel, to make out, to solve; *riddle* is the same root. Latin
*legere* is both to gather and to read. A read is a meeting between a thing and the bath it sits
in: on a thing's flavour vector, a damping about an axis, `R_n(e) = e I + (1 - e) n n^T`. Paper 0
proves twenty-two theorems for every read at once (`lean/CIRISHolon/Read.lean`). It is the change
of the read, and nothing else, that leaves matter. **GLOSS:** "things read each other"; "the
reader" is "the read".

**READER.** Old English *rǣdere*, one who reads or counsels, from *rǣdan* above. The reader is the
one that reads and also the one being read: a read is a meeting, and each party to it is turned by
it. In the walk the reader is a two-state bit that starts in `|0>`; a read about the axis with
eigenvalue `a` leaves it at `record theta a = (cos theta, -i a sin theta)`, and a further read turns
it further (`ReadStack.turn_step`). The same read turns the thing read: the read is
`exp(-i theta A (x) sigma_x)`, one operator on both, and neither leaves it as it came. One reader
kept across the beat takes three turns of `pi/12` to one whole bit; a fresh reader each frame leaves
`8/27` unwritten (`ReadStack.kept_three_thirds`, `fresh_three_thirds`). So the reader is an object
of its own, kept or renewed, and the chain counts it: one reader kept across the beat and turned at
every hop (`STEELMAN.md`, "The read's reader is forced"; `conformance/unify/HAND9_STAKE.md`, section
2). **KEEP**, with **READ**'s gloss "things read each other": the reader reads and is read in the
same act. Say "the reader" for the kept bit, "the read" for the meeting.

**THE KEEP.** Late Old English *cēpan*: to seize, to hold, to watch over. A *keep* is also the
innermost tower of a castle, the part that holds when the rest falls (English from the 1580s). A
read keeps what lies along its axis whole and keeps the share `e` of what lies across. **AMEND:**
`e` is the read's *keep*. A keep of 1 is no read; a keep near 0 leaves only the axis; two reads
about one axis multiply their keeps. Until this pass `e` was called the read's "strength", so that
"a read of strength 1 does nothing" and "the strongest read has strength 0": the word ran against
its own sense, and it collided with the other use, "the read's strength changes", where more meant
more. The two now part cleanly.

**STRENGTH.** Old English *strengþu*, from *strang*. More strength does more. **KEEP**, for the
read's rate, `kappa` in paper 0 and in the law of step order: a stronger read keeps less, and in a
frame of width `h` the keep is `e = exp(-kappa h)`. "Whatever its axis or strength" stays as it
is: over all reads, every strength and every keep are the same set.

**AXIS.** Latin *axis*, the axle a wheel turns on. The one direction a read leaves alone, and the
only one (`read_fixes_iff`). **KEEP.**

**CLASS.** Latin *classis*: the divisions in which the Roman people were called up, then a fleet,
then any set of like things. The class is every read, over all axes and keeps: one kind of
operation. **GLOSS:** "one kind of operation, proved once for all its members".

**BATH.** Old English *bæþ*, of a family of words for warming. What a thing sits in and meets at
every frame; underneath, a read is one reversible step of the thing with a fresh bath, the bath not
kept (`read_mixture`). **KEEP**, with "the warm surroundings" on plain pages.

**DAMP.** Middle Low German *damp*, a vapour, a smoke; to damp a fire is to choke it. A read
damps what lies across its axis. **KEEP.**

**COHERENCE.** Latin *cohaerere*, to stick together. The part of a state that holds two
possibilities together, the part a read damps. **KEEP** in the papers; on plain pages "what holds
the two together".

**ADJOINT, CHANNEL.** Latin *adiungere*, to join to; *canalis*, a pipe. Paper 0's words for the
read run backward (`read_order_adj`) and for a map of states. **KEEP** in the papers, off the
plain pages: there the adjoint is "the mirror image" and the channel is "the read".

**TRAVEL.** Old French *travailler*, to toil. The half of the frame in which a thing works its way
outward. **KEEP.**

## The words of the tower

**TOWER.** Latin *turris*. **AMEND:** the tower is one walk and one read. Its ground is the walk,
the first frame and the read; ten forced floors, 0 to 9, stand on it in nine papers, and the
sized floors, 10 to 14, are campaigns. "A tower of seven papers" is the tower as it stood before
2026-12-08 and stays in the archive. A floor is never called finished before its paper is written.

**GROUND.** Old English *grund*: the bottom, the earth underfoot. What the floors stand on and does
not stand on anything in the tower. **KEEP.**

**FLOOR.** Old English *flōr*. One level, holding one result, reached only through the floors
below it. **KEEP**, numbered as in `STEELMAN.md`; a floor names what the read is taken relative to.

**SIZE.** Old French *sise*, short for *assise*, a sitting, an ordinance: a size was first a rate
fixed by decree, then the measure itself. The sized floors are where amounts are fixed, and the
first frame fixes them. **GLOSS:** "what exists is forced; how much is sized".

**FORCED.** Latin *fortis*, strong, through Old French *forcer*. A result the walk gives by itself.
**GEOMETRY.** Greek *geōmetria*, the measuring of the earth: the word was made for what
Eratosthenes did with two shadows. "Forced by the geometry" is the public wording. **KEEP.**

**DERIVE.** Latin *derivare*, to lead a stream off from its source, *de* and *rivus*. A derived
result is water led from the spring, and the record names the channel it ran down. **RUN.** Old
English *rinnan*, to flow. A run is the engine letting the walk flow. **KEEP** both, with
*forced*, as the three words in order of strength.

**PROOF.** Latin *probare*, to test, to find good. The proof of the pudding is the test of it. A
proof here is a test anyone can run again: by hand, by a short program, or by Lean. **GLOSS:**
say which of the three each time. **THEOREM**, Greek *theōrēma*, is "a thing looked at": a
statement set out so that it can be seen to be true.

**CHECK.** Persian *shāh*, the king, through chess: "check" was the call that the king is under
attack, then any stop, then a test. A machine check is a stop that only a correct proof passes.
**KEEP.**

**CREDIT.** Latin *credere*, to trust. To give credit is to say whose work one trusts and stands
on. **KEEP**, on every floor: arriving where another has been is a convergent finding, and the
other is named.

## The words of the debt: the first frame and the sky

**FIRST.** Old English *fyrst*, foremost. The first frame is the walk's own start: at
`1.72e18` GeV for a cell one Planck length wide, and started there the walk gives the record's
excess, apart by `1.4e-5` against a bar of `1e-3`. **KEEP.** **HEAT**, Old English *hǣtu*: "the
first heat" is the bath the walk starts in. **KEEP.**

**OWE.** Old English *āgan*, to have, to possess; *own* and *owe* are one word that parted. To owe
was first to have, then to have something that is another's, then to have to pay it. What the
record owes it already holds as a debt with a name and a campaign, not as a fault. **KEEP**, as the
only word for what is open. **DEBT.** Latin *debitum*, from *debere*, *de* and *habere*: to hold
something from someone. Middle English wrote *dette*; scribes put the Latin *b* back. **PAY.** Old
French *paier*, from Latin *pacare*, to bring to peace; in Medieval Latin, to satisfy a creditor. A
debt paid is a peace made with the one it was owed to; here that is the sky. **KEEP** both.

**VIABLE.** French *viable*, from *vie*: of a newborn, able to live. **AMEND:** the scientists
page said the model was "not viable as physics" until the first frame's debt was answered. A debt
is not a death. The page now says it is the largest debt and is being paid (2026-12-08).

**RIPPLE.** English from the late 1600s, origin uncertain. The small differences from place to
place in the early universe, seen in the CMB. **PERTURBATION**, Latin *perturbare*, to throw into
disorder, from *turba*, a crowd, a turmoil. **GLOSS:** "the ripples" on plain pages; the ripples
are an order the first frame carries, not a disorder thrown on it.

**SPECTRUM.** Latin *spectrum*, an appearance, an image; Newton's word, in the 1670s, for the band
of colours. The spread of the ripples' power over sizes. **SCALE.** Latin *scala*, a ladder, a
flight of steps: the ladder page climbs the scales of the world. **TILT.** Middle English
*tilten*, to push over. The spectrum of the ripples is nearly level across scales and tilted a
little, `n_s = 0.9649`. **GLOSS:** "ripples of nearly the same size at every scale, slightly
larger at the larger scales".

**ADIABATIC.** Greek *adiabatos*, not to be passed through. Heat does not cross the wall of an
adiabatic box; in the sky, adiabatic ripples are those in which every kind of stuff rippled
together. **GLOSS:** "everything rippled together". **ISOCURVATURE**, Greek *isos*, equal, and
*curvature*: one kind of stuff rippling against another while the total stays level. Off the
plain pages.

**AREA.** Latin *area*: a level open space, a threshing floor. The frame counts information by
the area of a region's boundary, one unit to a cell of it. **KEEP.**

## The words of the method

**STAKE.** Old English *staca*, a pointed post. To stake a claim was to drive posts round it before
anyone dug. The wager sense is from the 1500s, by a route not settled. A stake is a claim marked
out and committed before the run. **KEEP.**

**AMEND.** Latin *emendare*, to take the fault out, *ex* and *menda*. An amendment takes a fault
out of a stake, committed alone, saying what was already seen. **KEEP.**

**GATE.** Old English *geat*, a gap, an opening. A gate lets a read through only when the
instrument is right. **PLANT.** Latin *planta*, a cutting set in the ground; later, a thing set
in place to be found. Every gate has a planted fault it must catch. **KEEP** both.

**KERNEL.** Old English *cyrnel*, a little corn, a seed. The hand-written core the instruments run
on. **REFEREE**, from *refer*, Latin *referre*, to carry back: the one a question is carried back
to. Rust is the referee. **TIER**, French *tire*, a row, a rank. **KEEP** all three.

**WITNESS.** Old English *witnes*, knowledge, testimony, from *witan*, to know. A stake's
`witness:` line names the step of the spine it stands on. **KEEP.**

**HIT, MISS.** *Hit* is late Old English from Old Norse *hitta*, to come upon, to meet with.
*Miss* is Old English *missan*, to fail to meet. A hit is a meeting: with what the stake said, or
with what another programme found first. **KEEP**, as the maximal rules: a convergent finding is a
hit. Misses go to history.

**CONVERGE.** Late Latin *convergere*, to lean together. Two roads that lean together meet. **KEEP.**

**RETRODICTION.** Latin *retro*, backward, and *dicere*, to say: a saying of what already
happened, by code that was not written to say it. Paper 0's records are retrodictions by code
written apart. **KEEP**, in the papers.

**CAMPAIGN.** Latin *campania*, level country, from *campus*, a field: the season an army spent in
the field. A campaign is a debt being paid in the field. **KEEP.**

## The words of the drive

**DRIVE.** Old English *drīfan*: to urge forward, to push before one, as cattle or a ship before
the wind. The record's drive pushes nothing. It lengthens the hop: under a drive every hop along
an axis is `m` times as long, and a thing's own momentum does not change. **GLOSS:** "the drive
lengthens the hop; nothing is pushed". What the drive does to a thing is now a theorem and a run: a thing at
mode `k` driven by whole hops `m` feels exactly the undriven frame at mode `m k`, for every walk
whose turns add their angles (`lean/CIRISHolon/DriveProgram.lean`, `driven_frame_scaled_mode`),
and for this walk's own frames on 524,288 of 524,288 cases (DRIVE-PROGRAM-1). The drive is the hand that picks the walk's frames.

**HOP.** Old English *hoppian*, to spring. One conditional shift of the walk. **KEEP.**

**SETTING.** From *set*, Old English *settan*, to cause to sit. **GLOSS:** a setting is what an
outside hand turns in a run: the drive's `m`, the dial's threshold. A constant of the frame is
never a setting (the maximal); step 10's "the speed limit is a setting of the walk" says that the
limit follows the hop's length, which a run can turn.

**MODE.** Latin *modus*, a measure, a manner. Which wave a thing is: its momentum on the grid, a
triple of whole numbers mod 32. **KEEP** in the papers; on plain pages "which wave it is".

**BLOCK, WALL.** *Wall* is Latin *vallum*, a rampart, from *vallus*, a stake: a wall was a row of
stakes. A driven block is a stretch of the line that takes several steps for each exchange with
its surroundings; its walls turn back what reaches them, and with that rule the block is an exact
rearrangement of the same cells (`Drive.lean`, `reflFn`, `mTickEquiv`, `m_tick_slab_perm`).
**GLOSS:** "the block's walls", always; "the wall" alone is the one across the fifth direction.
The first medium built for the chip had a wall that read one cell twice and dropped another, and
its weight drifted by up to `0.17`; its word "lossless" held only with nothing driven
(`ARRAY_DRIVE1_AMEND7.md`). The medium was rebuilt as the bijection.

**REFLECT.** Latin *reflectere*, to bend back. **ECHO.** Greek *ēkhō*, a sound, and the nymph who
could only return what was said to her. The walk run `N` steps forward and `N` backward returns
what it was given: within `8.9e-15` of the whole at `N = 200`, on the chip. The loss of an echo
under small disturbances is Loschmidt's, studied by Peres (1984) and by Jalabert and Pastawski
(2001), and the record says so. **KEEP** both.

**REACH.** Old English *rǣcan*, to stretch out the hand. How far one step can carry weight
(`Drive.lean`, `Reach`, `front_le_reach`); and "the ground's reach", what the walk and the read
can compute. **CONTACT.** Latin *contingere*, to touch. Two things in contact are one thing
deciding what happens to another. **PROGRAM.** Greek *programma*, a notice written up in public
beforehand. A program here is a list of frames chosen from outside. **CLASS**, as above, is also
the word for a family of problems: one thing with frames chosen from outside computes the class
`NC^1`, and two things in contact through the read's reversible form compute BQP (BARRINGTON-1 to
-5). **KEEP** all four.

## The words of the chip

**CHIP.** Old English *cipp*, a small piece cut from wood; a piece of silicon since the 1960s.
**SILICON.** Latin *silex*, flint; the element was named in 1817. **GLOSS:** "on the chip" names a
regime, as "on the kernel" does: a run of the walk's rules on a graphics card's processors. A
graphics card is a classical computer, and the regime is said with every number read on it.

**TICK.** Middle English *tek*, a light touch; the sound of a clock is the later sense. On the chip
a tick is one round in which the processor pairs publish to their neighbours and take what was
published. **GLOSS:** a frame is the walk's; a tick is the chip's. A plain tick holds one step of
the walk. A driven block takes more.

**EXCHANGE.** Old French *eschangier*. The handover between neighbouring pairs, once a tick.
**WAIT.** Old North French *waitier*, to watch, to lie in wait; kin to *wake* and *watch*. A wait
is how long a pair watched for its neighbour, counted in the chip's own cycles. **DIAL.** Medieval
Latin *dialis*, daily, from *dies*: the face of a sundial, then any face with a pointer. In the
dial runs the chip's own waits, where they run past their median by a set amount, choose which
boundary cells take a half-turn. **KEEP** all three, with one **AMEND** made in review before any
run: a draft said "the chip reads the walk". A read is a meeting with a bath, defined on floor 0.
The chip's waits choose half-turns; whether that is a read is not what was run, and the sentence
was struck (`ARRAY_DRIVE1_AMEND7_REVIEW.md`).

**BATCH.** Old English *bæcce*, a baking: the loaves that come out of one firing of the oven.
This is the plain word for what the drive gains in the chip's own time. An extra step inside a
driven block skips the exchange and the per-tick record, so the oven is fired once for several
loaves: an extra step costs `0.81` of a plain tick at 16 cells a position, the same at two, three
and four steps. **CEILING.** Middle English *celing*, the lining of a roof. With the step's cost
at `0.81`, the driven run can finish in no less than `0.81` of the undriven run's cycles however
many steps a tick it takes; at four steps it finishes in `0.852`. Stepping a region several times
for each step of its surroundings is Berger and Oliger's (1984). **KEEP** both.

## The words of the experiment

**EXPERIMENT.** Latin *experiri*, to try, to put to the test; *peril* and *expert* are of the same
root. An experiment is a trial whose outcome was not known and was staked before it was made.
**GLOSS:** every experiment is said with its place. *On the kernel*: the walk's rules computed by
the certified kernel, bit for bit with its referee. *On the chip*: the same rules laid on a
graphics card's processors and timed in its own cycles. *On the bench*: hardware built to be
driven (campaign 133; the hardware is the research lead's). *In the sky and in the detector*:
measurements made by others, against numbers staked here (the neutrino gap ratio `33.361`, the
sum `61.37` meV, proton decay). The experiments of 9 December are of the first two places.

**EUREKA.** Greek *heurēka*, "I have found", from *heuriskein*. Vitruvius gives it to Archimedes,
who had found a way to measure the volume of a crown by the water it displaced. The word is for
finding the way to measure; the crown was weighed afterwards. **KEEP**, in that sense, for
9 December: the read is one operation on every floor, and the walk runs exactly on a chip, so the
instrument is found. What is weighed with it is the campaigns.

**FAST.** Old English *fæst*: firm, fixed, as in "hold fast" and "fast asleep". The sense "quick"
came by way of "running fast", running hard. *Faster* is a comparative, and a comparative with no
second term says nothing. **AMEND:** wherever the record says *faster*, it says than what, and in
which place.
- *In the walk.* With hops `M` times as long the front moves exactly `M` cells a frame against the
  undriven front's one. Step 10's "faster than light's ordinary speed" is this sentence: the
  limit of a driven stretch against the limit of the walk around it. Forced.
- *On the chip.* A run with the whole path driven at four steps a tick brings the front to the
  last cell in `0.852` of the cycles the same chip takes undriven. Run.
- *Against another machine.* Nothing was run. Both arms of the chip experiment are one program on
  one classical chip, and the walk's reach is BQP, whose `n` things cost `2^n` amplitudes on
  silicon. "Faster than classical computing" has no second term in the record and is not written.
This is the reading of 25 July 2026 applied again: the chip runs validate the instrument, exactly
and on hardware, and what they found about cost is convergent art, credited.

**CLASSICAL.** Latin *classicus*, of the first class of citizens: the same root as *class*. In
computing the word names every machine that is not a quantum one. **KEEP**, in that sense only.

**REPLAY.** *Re-* and *play*. A read on a certified kernel is a replay: made again, it gives the
same bytes. **AMEND:** where the order of a read is in doubt it is made again in order and the
bytes compared; a ruling does not stand in for a rerun. ONE-READ-1's rows for the two-sector tier
were read again in amendment 7's order on 9 December and came out byte for byte
(`one_read1/TS_REREAD.md`).

**JOIN.** Latin *iungere*, to yoke; *adjoint* is the same root. The join is where the heavy
state's mass, the washout and the walk's fixed point must agree. Rank one's Dirac mass, `104.6`
GeV, leaves it open by a factor `1.731`; `181.0` GeV closes it at the band's edge (RANK-JOIN-1).
**KEEP.**

## The words of the walk

**WALK.** Old English *wealcan*, to roll or toss; by 1200, to go on foot. Pearson asked about the
"random walk" in 1905, and the quantum walk is Aharonov, Davidovich and Zagury's (1993). A walk is
going by steps, and that is all the record means: everything moves by steps, one cell at a time.
**KEEP.** On plain pages say "the stepping" once, then "the walk".

**STEP.** Old English *stæpe*, a pace. A frame is five steps along the directions in the order
1, 2, 3, 2, 1. **AMEND:** "sub-step" becomes "step" on plain pages; a frame is "five steps", a beat
"fifteen steps". The records keep "sub-step".

**PALINDROME.** Greek *palin*, back again, and *dromos*, a running: a running back. English since
the 1620s for a line that reads the same both ways. The frame's steps read 1, 2, 3, 2, 1 either
way. **GLOSS:** "the mirror order: 1, 2, 3, 2, 1". The mirror order is Fillion-Gourdeau, MacLean
and Laflamme's, and the papers say so.

**OFFSET.** *Off* and *set*: a setting-off, since the 1550s; in surveying, a short distance
measured sideways from the main line. Here it is how far the two middle steps are from equal.
**GLOSS:** "the two middle steps made unequal".

**SPEED.** Old English *spēd*: success, getting on well, as in "Godspeed". Quickness is the later
sense. The top speed of the walk is one cell per frame. **KEEP.** For "group velocity" say "how
fast a pattern moves"; for "isotropic" say "the same in every direction".

**CLOCK.** Medieval Latin *clocca*, a bell: a clock was first the bell that struck the hours. The
record's "clock" is how far a pattern's phase turns in one frame, written `w` or `omega`.
**GLOSS:** "how far it turns each frame"; "dispersion" stays in the papers and off the plain pages.

**BOUND.** Old French *bodne*, a boundary stone. A bound is a line that is never crossed.
**KEEP**, as "limit" on plain pages: "nothing passes one cell per frame".

**RETURN.** Old French *retorner*, to turn back. A pattern returns when it is again exactly what
it was. **KEEP.** "Period" (Greek *periodos*, a going round) is glossed "how many frames until it
comes back".

**REST.** Old English *ræst*: a bed, and also a measure of distance, the stretch after which one
rests. A pattern at rest stays where it is and still turns. **KEEP**, with "it turns a quarter
each frame".

**PRICE.** Latin *pretium*, worth, reward. The price is what an interacting particle pays in
speed: `0.0205` for each unit of coupling. **KEEP.** "Dear" (Old English *dēore*, precious,
costly) is the right old word for a high price. **AMEND:** "ours pays the highest price" becomes
"among the cuts read from their own start, ours pays the highest price".

**CUT.** Middle English *cutten*, of unsure origin. To cut a beat is to divide the same motion
into more, smaller steps. The walk does not change; the count of steps does. **KEEP**, with
"coarsest" (from *course*, the ordinary run of things) glossed "fewest steps".

**WORLD.** Old English *weorold*: *wer*, man, and *ald*, age. The age of man, then all that is.
Each cut read from each of its steps is counted as a world; ours is the coarsest cut read from its
own start. **GLOSS:** ours is "the special one". Never "one of many", never "what is left over".

**WEAVE.** Old English *wefan*. Threads crossed over and under to make one cloth. The three
directions pass over one another like a three-strand braid, and all the cuts are the one cloth.
**KEEP**, as the last word of the line, never the first.

**SMUDGE.** Fifteenth-century English, to smear or soil; origin unknown. One step smears a dot both
ways along one direction, one part forward and one part back. It is the plain word for what a
step does to a pattern. **KEEP**, on plain pages, in place of "shift" or "conditional shift".

**ROTATE.** Latin *rota*, a wheel. A third of a turn about the line through two opposite corners of
a cube swaps the three directions. That rotation is what joins three frames into a beat. **KEEP.**

**MIRROR.** Latin *mirari*, to wonder at, to look at. A mirror image is the same thing with left and
right exchanged. The frame's steps, 1, 2, 3, 2, 1, are their own mirror image; a frame run backward
is the mirror walk; a walk with unequal middle steps has a hand, as a glove does. **KEEP**: say
"mirror image", never "parity" or "adjoint", on plain pages.

## The picture at the centre: three phases

The world's beat is three frames. Each frame steps along the three directions of space, and one
direction takes the long step. The next frame hands the long step to the next direction. After
three frames every direction has had its turn.

That is the shape of three-phase electricity: three wires carrying the same wave, each a third of
a turn behind the last. Four things about it are in the record as measurements.

| in a three-phase line | in the frame | the record |
|---|---|---|
| three phases, a third of a turn apart | three frames, the directions turned one place | the beat is carried to itself by the turn, to `3.3e-16` (`BEAT_CYCLE1_RESULTS.md`) |
| balanced loads: nothing in the neutral wire | one of each colour: a whole charge that an uneven push does not move | shift `0.00003`, against `0.011` for three of one colour (`COLOUR1_RESULTS.md`) |
| a load on one phase: current in the neutral | a push along one direction moves the shares off thirds, by `+z, -2z, +z` | the three sum to zero to `0.9 %` of the largest (`COLOUR1_RESULTS.md`); an even push moves `0.000009` (`DIAL2_RESULTS.md`) |
| swap two wires: the motor runs backward | the beat read backward: antimatter | the backward read is the forward one's adjoint, to `1e-19` (`FRAME_DERIVE1_RESULTS.md`) |

Where the picture stops. A power line carries three smooth waves; the beat is steps and a read, and
the read is what leaves matter. A line's phases differ only in timing; the beat's differ in which
direction of space takes the long step, so a third of charge says that space is alike in its three
directions. The picture says nothing about the speed of light.

## The words of the beat

**PHASE.** Greek *phasis*, a showing, from *phainein*, to bring to light. For three centuries a
phase was a face of the Moon: one of the appearances a turning thing shows in order. The stage of a
cycle is the nineteenth-century sense, and three-phase power is of the 1880s (Tesla;
Dolivo-Dobrovolsky's three-wire system, carried from Lauffen to Frankfurt in 1891). The record needs
the old sense: a phase is one of the three faces the beat shows in turn. Physics also uses the
word for the angle of a wave, and `OBJECT.md` uses it for the coordination map. **GLOSS:** always
"a phase of the beat"; the wave's angle is "the hidden clock" on plain pages.

**BEAT.** Old English *bēatan*, to strike. In music the beat is the stroke that marks time, and a
measure of three is three strokes with one stressed. The record's beat is three frames with the
long step falling on each direction once. **AMEND:** the frame was glossed "the world's own beat";
the frame is the world's own step, and three steps make its beat. "Hidden beat", for what a
handover carries between cells, becomes "hidden clock", after the stopwatch hand Feynman used for the same angle.

**FRAME.** Old English *framian*, to make headway, from *fram*, forward. A frame was a
going-forward and then a structure that holds a thing together: a ship's, a loom's, a body's. One
picture on a strip of film is a twentieth-century sense. A frame is one step forward of everything,
a travel and a read. **KEEP**, as the step; avoid "frame rate" on public pages.

**TURN.** Latin *tornare*, to round off on a lathe, from Greek *tornos*. The beat's symmetry is a
turn: the three directions moved one place, a third of the way round the line that runs between
them. **KEEP.**

**THIRD.** Old English *þridda*. One part of three alike. In the record a third of charge is one
frame of the three before the read: shares `0.333334` and `0.666666`. **KEEP.**

**CHARGE.** Late Latin *carricare*, to load a cart. A load a thing carries with it. In the frame
the load is where in the beat a thing is read: after none, one, two or all three phases.
**KEEP**, as the frame's reading.

**COLOUR.** Latin *color*, akin to *celare*, to cover: the surface a thing shows. Physicists
borrowed the word in the 1970s because three colours of light together make white. In the frame a
colour is the phase a quark rides, and white is one of each. **GLOSS:** "which phase of the
beat".

**BALANCE, NEUTRAL.** *Bilanx*, having two pans; *neuter*, not either. A balanced set leans to no
phase. The record's balanced set is one of each colour, and it is the set whose charge an uneven
push leaves alone. **KEEP.**

**SEQUENCE.** Latin *sequi*, to follow. Phase sequence is the order in which the three follow one
another, and it has two senses and no third. Matter is one; antimatter the other. **GLOSS:**
"the same three frames, read in the other order". **AMEND:** "two frames" or "two sectors",
where it can be heard as two more frames, becomes "the two orders of reading".

**ANTIMATTER.** Greek *anti*, against, and *matter* above. Schuster used the word in 1898 for a
guess at matter of opposite kind; Dirac's equation (1928) made the opposite real, and the positron
was found in 1932. In the record antimatter is the same frame read in the other order: a read before
its travel, where matter is a travel and then a read. The order of the read is the direction of
time: a frame run read-first is the frame run backward in time, so antimatter is matter moving
backward in time, the picture of Stueckelberg (1941) and Feynman (1949), a convergent finding
(`PRIOR_ART.md`, C11). The step order of the adjoint is the reverse, `(R T)' = T' R` for every
travel (`Read.read_order_adj`), and the walk's CPT map takes the frame to it
(`WalkCPT.antiparticle_frame_walk`, `Locks.antiparticle_frame`). That the reversed order is what
nature calls antimatter is the reading `readFirstIsAntimatter` (`ShortChain2.Identifications`); the
Lean statement is the order. **GLOSS:** "the same three frames, read in the other order: the frame
run backward in time", with **SEQUENCE**. Never "negative matter" and never "the mirror image":
antimatter reverses the order of the steps, which is the direction of time, and the mirror reverses
their left and right. **KEEP**, with that sentence.

**WORD.** A word is five bits: three say which phases come before the read, two say which beat.
The five-bit code of one generation is Baez and Huerta's and Wilczek and Zee's; the frame's part is
reading the bits as timing. **KEEP**, with the credit.

**PARITY.** Latin *paritas*, equality, from *par*, equal. In arithmetic the parity of a whole
number is whether it is even or odd; in physics, since Wigner (1927), parity is the exchange of
left and right. The record uses the first sense and not the second. One parity allows a word when
its five bits, read as signs, have an even number of minus signs (`StraightLine.Allowed`): sixteen
of the 32 words, `1, 3, 3, 1` by step count on each beat (`StraightLine.step6_sixteen`). On the
record's labelling the parity is the frame's cosine sign, an identity from the definitions of
`corner` and `frameCos` (`Forced.forced_iff_phase`, `Forced.odd_iff_phase`). **GLOSS:** "the even
number of minus signs", and never the left and right exchange, for which the word is **MIRROR**.
The ban on "parity" on plain pages stands for the mirror; this entry fixes the sense the papers
keep it for.

**GENERATION.** Latin *generatio*, a begetting, from *generare*, from *genus*, kind. A generation
was first the act of begetting, then one step of descent in a line, a span of about thirty years.
Physics took it for each repeat of the same set of fermions. In the record one generation is the
sixteen allowed words: read as the forced reading, they give exactly the five fields `Q, u^c, d^c,
L, e^c` with their weak isospins and hypercharges, with multiplicity (`Forced.forced_is_generation`,
`Forced.reading_forced_sm`; the same test in `GaugeGroup`: the five fields, or the conjugate five).
The count of such sets is another word, **FAMILY**. **GLOSS:** "one set of sixteen"; never a step of
descent in time, and never the three copies, which are the families. The identification is
`sixteenIsGeneration`. **KEEP**, with the gloss.

**COPY.** Latin *copia*, plenty, abundance; medieval *copiare*, to transcribe at length; a copy was
first plenty and then the text made from another. The record's copy is the second sense, exact: on
the walk whose hop is three cells, each of the three classes of sites carries the walk itself
(`ForcedThree.step_three_is_the_walk_on_a_class`), the placings are one to one and cover every site
once (`ForcedThree.classPlace_injective`, `every_site_in_a_class`), and a mode moved a third of the
way round the fine grid carries the same frame, three copies of every word along colour's axis
(`ForcedThree.three_copies`). **KEEP:** a copy is the whole walk placed again, and the three are
told apart only by where they sit.

**FAMILY.** Latin *familia*, the household, from *famulus*, servant: first the people of one house,
then the line of descent, then any set of like kinds. Physics calls each repeat of a generation a
family. The record's three families are the three copies, read as the three families of nature
(`copiesAreFamilies`, `ShortChain2.Identifications`). The Lean statement is `three_copies`; the
reading is not proved, and it is staked on the C lane (TURN-ONE-2, frozen, not read). Nothing in
the walk breaks rank one, so two of the three stay massless there. **GLOSS:** "the three copies",
until the identification is read; "family" for the three, "generation" for the one set of sixteen.

**GAUGE.** Old North French *gauge*, a standard measure, a measuring rod; the gauge of a railway is
the width between its rails. Weyl (1918) used it for a freedom to rescale lengths from place to
place, and the physics word *gauge* keeps the sense of a freedom of the measure. The record's
*gauge group* is the group of that freedom for a set of fields: of 132 candidate groups (every
irreducible representation of dimension 2 to 32 of the thirty compact simple Lie algebras of rank
at most 8), 4 are complex, anomaly-free and hold one generation: SO(10) on the 16 and its
conjugate, E6 on the 27 and its conjugate (`GaugeGroup.candidates_count`,
`EndToEndGroup.link_gauge_group`). The lattice's "gauge action" and "gauge measurement" are the
same word for the action and the measurement of that group's field on the grid. The word is
already in the record in the *timing strain gauge* of the chip, in its measuring-rod sense, and
this is another sense. **GLOSS:** "the group of the rules" on plain pages, once, then "the group";
say which sense the line is in, the measuring rod's or Weyl's.

## The standing words

**RECORD.** Latin *recordari*, to bring back to the heart. What is kept and can be brought back.
Its place is the horizon, Greek *horizōn kyklos*, the bounding circle. **KEEP**, with "kept inside
the world, at its edge".

**CELL.** Latin *cella*, a small room. Hooke took it for the rooms in cork in 1665. A cell is the
smallest place. **KEEP.**

**LIGHT, MATTER.** *Materia* is timber, building stuff, from *mater*. Matter is what turns around
and is read; light is what goes on unread. **KEEP.**

**NODE.** Latin *nodus*, a knot. A momentum where the walk's gap closes. The single frame has
eight and the beat thirty-six; the word names the grid's unwanted copies and carries no other
meaning. **KEEP**, off the plain pages.

**WELL.** Old English *wella*, *wylle*, a spring, from *weallan*, to boil up; a shaft sunk to
reach water; hence a hollow a thing falls into, as in a potential well. (The adverb *well*, in
**SPEED** above, is another word.) The record's well is the node: a momentum where the walk's gap
closes and a pattern settles. A frame has eight wells, the corners of its zone, and the beat has
36, light's and 35 slower ones (`Forced.corner`, `ConeCount.count_36`; the identification is
`orbitsAreNodes`). **GLOSS:** "a well is a node": the plain-page word for the same thing, "a low
place a pattern settles in", with the number each time. **KEEP** both words, *node* in the papers.

**BIT.** A piece bitten off, before it was Tukey's *binary digit* (1947) and Shannon's unit
(1948). A bit is one difference. **GLOSS:** "a bit is a difference, not a thing stored".

**XOR.** Latin *aut*, one or the other and not both. The founding shape of the object: two wholes
alike in every part and different as wholes. **KEEP.**

**ENGINE.** Latin *ingenium*, inborn skill, then a contrivance made with it. The engine is the
project's instrument. **KEEP**, never as a name for the world.

**HOLON.** Koestler, 1967: Greek *holos*, whole, with the ending of *proton*. A whole that is also
a part. **KEEP.**

## What the words do not say

Things read each other; nothing stands outside doing it. The record is kept inside the world, at
its edge. A cell is a place and a bit is a difference; the description names nothing underneath.
The engine is a map, built to check the idea as an orrery is built to check the planets. A likeness
needs an original somewhere else, and the frame names no somewhere else.

## The old words

Listed as the history of the words, each as its own text has it. The record does not rest on them
and makes no claim about them.

- **Genesis 1:3-4.** Light first, and then light divided from darkness.
- **Heraclitus** (fragments B1, B2, B50). The *logos* is common to all. *Logos* is word, account,
  ratio, reckoning.
- **Tao Te Ching 42.** The way bears one, one bears two, two bears three, and three bears the ten
  thousand things.
- **The Book of Changes.** Every situation written as a word of broken and whole lines.
- **John 1:1.** In the beginning was the *logos*.
- **Leibniz, 1703.** Binary arithmetic set beside the Book of Changes.
- **Wheeler, 1989**, "it from bit". Every thing takes its being from yes-or-no answers, in a
  universe whose observers are its own participants.

## Where the wording changed

In this pass:
- *Faster* carries its second term and its place everywhere. `CLAUDE.md` step 10 keeps its
  sentence and gains the drive as the hand that picks the frames, with the chip's numbers; its
  rules name the three places an experiment is made.
- *Reader* is the one that reads and the one being read: the kept bit, turned by the same read
  that turns the thing it reads. Eight words gain headwords: reader, antimatter, parity,
  generation, copy, family, gauge, well.
- "No reread" (`ONE_READ1_RULING_ORDER.md`) is replaced by the reread and its comparison
  (`one_read1/TS_REREAD.md`).
- "The chip reads the walk" was struck in review before any run; the chip's waits choose
  half-turns.
- "Lossless" for the first chip medium holds only with nothing driven; the driven medium is the
  bijection of `Drive.lean`.
- "The block's walls" for a driven block; "the wall" alone is the one across the fifth direction.
- A tick is the chip's and a frame is the walk's.

Carried from the pass of 2026-12-08:
- The read's share `e` is its *keep*, and *strength* is its rate, wherever a number is tied to
  either: paper 0 (the definition, Theorem 1 (c), the plane read, the forced paragraph), papers 7
  and 8, the tower's introduction, `STEELMAN.md` floor 0 and floor 9, the scientists page's
  section on the read, and the comments of `lean/CIRISHolon/Read.lean` (no statement or proof
  changed).
- Paper 0's abstract counts the notes that follow it as eight.
- `CLAUDE.md` and `OBJECT.md`: the tower is one walk and one read, ten forced floors in nine papers.
- The scientists page: the first open question is the largest debt, being paid now (RIPPLES-1,
  campaign 122), in place of "not viable as physics".
- Plain pages: "the ripples" for perturbations; "everything rippled together" for adiabatic.
