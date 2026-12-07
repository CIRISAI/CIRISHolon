# The steelman

A tower of seven papers, written fresh on 2026-12-07 with the results it stands on named first.
Each floor stands on the ones below it, and
each draws a picture in words, says plainly what it claims, gives the numbers a run returned, what is checked in Lean, whose
work it rests on, and what would end it. Records are in `conformance/`; every number here is from a
run written down before it was made or from an exact derivation checked against one. The tower as
first written is in `archive/2026-12-07/STEELMAN.md`; the steelman in three layers is in
`archive/2026-12-06/STEELMAN.md`.

## The claim

**The world is one walk on a beat of three frames, and what a thing is, is when in the beat it
is read.**

A frame is a travel and a read. A beat is three frames, each the same five sub-steps with the
three directions of space turned one place, so the beat treats the three directions alike. Drawn
as a braid of the three directions, each frame passes one direction across the other two, and
three frames bring every direction home having held each of the frame's three places once. It
is three phases, as in a three-phase line: a third of charge is one phase, a set with one of
each colour is a balanced load, and antimatter is the phase sequence reversed. A
thing carries a word of five bits: three say which of the beat's three steps come before its
read, two say which beat. The sixteen words allowed by one parity are one generation of matter.

## The shoulders it stands on

A climber who reaches a summit and finds a cairn has not lost the climb. The cairn says the summit
is real. Much of this tower was reached that way: we built the walk, read its clock and counted
its words, and found that other people, working on other problems, had stood there first. Each
such result is a **convergent finding**: theirs by name, earned here, and stronger for having been
reached twice by different roads. The tower's foundations are other people's published results.
That is its strength. Every citation, with what was read of it, is in `PRIOR_ART.md`.

| our result | whose shoulders | what they did | what the frame adds |
|---|---|---|---|
| **The walk of floor 1**, its clock `cos w = cos k1 cos k2 cos k3`, and one top speed in every direction | Cedzich, Joye, Werner and Werner (2024); the mirror order, Fillion-Gourdeau, MacLean and Laflamme (2017); the symmetric split, Strang (1968); the one-pass walk before it, Bialynicki-Birula (1994) | Cedzich and coauthors wrote this walk down, as a change to Bialynicki-Birula's made to get a round region of travel, and proved its clock and its bound of one cell per frame. Their matrix is ours with two directions exchanged, the momentum reversed and the spin turned (their eq. 5.15, checked against the paper and on 1,000 momenta to `6e-16`). They also showed that the one-pass walk it replaces is not round: its region of travel is where three cylinders cross, so it runs faster along a diagonal (their eqs. 5.12 to 5.14). Fillion-Gourdeau and coauthors used the order 1, 2, 3, 2, 1 to solve the Dirac equation. | That the mirror order of the one builds the round walk of the other; exactly where the top speed is reached; the family of offset walks that joins their two walks, in which only this one is round; the proof in Lean; and every floor above. |
| **Return times `1, 2, 3, 4, 6`** | the crystallographic restriction; Niven (1956) | A grid can repeat only after these numbers of turns. | The same five on the walk, the grid's own `8, 16, 32`, and the speed each period sets. |
| **The beat**: the order of the directions turned from frame to frame | Strang (1968); Ryu, Jones and Frank (1995); Asbóth and Obuse (2013) | Changing the order of the sweeps from step to step is standard in split schemes, and a step started at each of its places is a family of "time frames". | What three turned frames do on this walk: exact thirds. |
| **Charge in thirds from three alike parts**, three orderings as three colours | Harari (1979) and Shupe (1979); Furey (2015); Bilson-Thompson (2005) | Harari and Shupe built quarks and leptons from three parts of two kinds: three of one kind is the positron, the three orderings of two and one are the three colours of a quark, and charge is the count over three. Half of floor 5's table is their table. Furey found the same count from a number operator. | The three parts are the three frames of the beat, alike because the walk's three directions are alike, so the thirds are exact and not put in. |
| **The sixteen**: one generation as a word of five bits | Wilczek and Zee (1982); Mohapatra and Sakita (1980); Georgi (1975), and Fritzsch and Minkowski (1975); Baez and Huerta (2010) | The spinor of SO(10) written as five signs; one generation with a right-handed neutrino placed in it; the generation as five yes-or-no bits, with the antiparticle as the flip of every bit. | The bits read as timing: three say which frames of the beat come before the read, two say which beat. |
| **The charge formula in bits**, charge as read time less one beat | Hamilton and McMaken (2023), their eq. 5, `Q = z - (r + g + b)/3`; it follows from Baez and Huerta's table | The electric charge as one bit less a third of the three colour bits. | The same formula with each colour bit read as "this frame comes after the read". |
| **One representation, one set of charges**: the 16 of SO(10), 4 of 132; hypercharges fixed by the anomaly conditions; eight nodes in groups 1, 3, 3, 1 | Georgi and Glashow (1972, 1974), Okubo (1977), Gürsey, Ramond and Sikivie (1976); Geng and Marshak (1989), Minahan, Ramond and Warner (1990), Foot, Joshi, Lew and Volkas (1990), Babu and Mohapatra (1989); Karsten and Smit (1981), Nielsen and Ninomiya (1981) | Which groups have complex representations free of anomalies; that the anomaly conditions fix the charges; that a lattice doubles its fermions. | Our finite searches return their answers, on the walk's own grid. |
| **Antimatter is the frame read backward** | Stueckelberg (1941); Feynman (1949) | A positron is an electron whose path runs backward in time. | An exact identity of one lattice walk, with the mirror named, checked in Lean. |
| **The order of the steps leaves an excess** | Lie; Trotter (1959); Strang (1968); Suzuki (1976) | Two orders of a split step differ at first order in the step, and the difference goes away as the steps shrink. | The frames are physical, so the steps do not shrink and the difference stays. It is the matter. |
| **The excess keeps its start** | Engelhard, Grossman, Nardi and Nir (2007); Bertuzzo, Di Bari and Marzola (2011) | Part of an excess lying along a flavour direction the washout does not touch survives even strong washout. | The walk's never-washed component is that protected direction. |
| **An excess with no CP phase in the decays** | Cohen and Kaplan (1987); Bertolami, Colladay, Kostelecký and Potting (1997) | A matter excess made by a background that is odd under time reversal, with no CP phase in any decay. | Here the time-odd thing is the order of the two halves of a frame. |
| **The slowing of an interacting particle on a fixed grid** | Collins, Perez, Sudarsky, Urrutia and Vucetich (2004); Mlodinow and Brun (2025) | A lattice with interactions slows matter against light by an amount that does not shrink with the cell; a one-pass walk is uneven by direction at first order. | The size on this walk, `0.0205`, alike in three directions, and the one setting that cancels it. |
| **How the walk looks to a moving reader** | Bisio, D'Ariano and Perinotti (2016) | A change of observer acts on a walk of this kind as a Lorentz map on its own momenta. | The moving read (MOVING-READ-1, staked). |
| **The boundary and the meeting of the forces** | Kawamura (2001); Hall and Nomura (2001); Lee, Raby, Ratz and coauthors (2011); Georgi, Quinn and Weinberg (1974); Langacker and Polonsky (1993) | A wall across a fifth direction in place of the heavy triplet; the one symmetry that protects the proton; the couplings run to one strength. | The wall is the horizon, and the scale where the forces meet is where the walk made matter. |
| **Energy equals temperature times entropy on the horizon** | Jacobson (1995); Cai and Kim (2005) | The equations of gravity and of the expanding universe from heat flowing through a horizon. | The cell: one unit of record each, and the count that sets dark energy. |
| **One heavy family and two light** (the keystone reading; staked, not yet read) | Harari, Haut and Weyers (1978); Fritzsch (1978, 1979); Koide (1983) | A mass matrix with every entry alike has one heavy family and two massless ones. | The three are copies the walk already has, and the read gives that matrix. KEYSTONE-1 stakes it. |
| **Reflection at a boundary in time** | Morgenthaler (1958); Moussa and coauthors (2023); Segal and coauthors (2026) | A wave in a medium changed everywhere at once splits into a forward and a backward wave; seen with microwaves, then with light. | The same on the walk, none for light along the drive, and the walk's own numbers for their benches. |
| **Two frames that do not commute make an AND gate** | Barrington (1989); Ablayev, Moore and Pollett (2002) | Programs over a group that is not solvable compute every formula. | The walk's own frames do it from the 8-grid up. |
| **The lock** (CIRISLock, its own repository) | Shannon (1949); Wegman and Carter (1981); Dolev, Dwork, Waarts and Yung (1993); Lo, Montagna and von Willich (2022) | Perfect secrecy from a pad; a tag no computer can forge; secrecy over several roads; all of it as one system of pre-shared keys. | One plain statement, a reference short enough to read at a sitting, a machine-checked first claim, and the record of how it was broken. |

## The tower

| floor | paper | what it says, in one line | proof |
|---|---|---|---|
| 1 | The walk and its top speed | steps in the order 1, 2, 3, 2, 1 give one top speed in every direction | by hand and in Lean |
| 2 | What comes back | patterns return only after 1, 2, 3, 4, 6, 8, 16 or 32 frames, and the period sets the speed | by hand, exact arithmetic, part in Lean |
| 3 | The beat and the thirds | three frames make a beat; a read after one or two frames holds a third or two thirds | exact arithmetic and Lean |
| 4 | The interacting walk | an interacting particle slows by `0.0205`, alike in three directions; one setting cancels it | numerical integral, converged over four resolutions |
| 5 | The sixteen | a five-bit word under one parity is one generation of matter | finite search and Lean |
| 6 | Matter over antimatter | antimatter is the frame read backward; a changing read leaves an excess | exact identity, Lean, and runs |
| 7 | Unification and the edge | the forces meet where matter was made; the proton is safe behind a wall at the horizon | numerical runs on published methods |

Floors 1 to 3 are mathematics of the walk and can be checked with pencil, a short program or Lean.
Floor 4 is the first number a physicist can argue with. Floors 5 to 7 are where the walk meets the
measured world. A floor is stated as a result; what is still being run is a campaign, named with
what it will read (`CAMPAIGNS.md`).

Two questions are open, and they turn out to be one: the spectrum of the heavy states. The heavy
states make the matter (floor 6), and through the seesaw the same states set the light neutrino
masses. Both answers wait on two things the tower has not yet reached: **why there are three families**
(campaign 36, the keystone) and **the walk's first frame** (campaign 117).

- **The excess is a measurement of the frame.** In this mechanism the matter excess exists because
  time moves in frames: its size is set by the frame duration, and it vanishes if time is smooth.
  If the measured excess was made this way, it measures the frame. The textbook mechanism makes the
  excess in a smooth universe from a CP phase in the heavy states' decays, which this mechanism does
  not use. If the three heavy states share one Dirac mass, that phase is exactly zero and the
  textbook mechanism makes no matter at all; whether they do is what three families must decide.
- **Where it starts matters, and the start it needs is the first frame.** FIRST-HEAT-1, read, on the
  frame's own ladder (fixed in proper time; `FIRST_HEAT2_D0_RULING.md`): from an empty bath at the
  reheating ceiling a bath alone does not make the excess (all eight rows), and an empty start makes
  it with the wrong sign (FH2). At the measured cell width, filling the heavy states with one to two
  times their equilibrium number, for under 1.5 % of the radiation's energy, makes it (FH4,
  `FIRST_HEAT1_AMEND1_RESULTS.md`). The record's own thermal start is a bath at a hundred times the
  heavy mass: at the Planck scale. The walk's first frame puts a bath there, at `z = 0.0109` against
  the record's `0.01`. Nothing equilibrates that early, so the first frame is an initial condition the
  walk must state. A standard inflationary history cannot reach it: it would make the CMB's
  gravitational waves about a billion times too large. So the walk's earliest epoch must break one of
  the standard assumptions (a known route is a squeezed state, which can lower the waves below the
  vacuum's), and it owes the CMB's large-scale ripples. Campaign 117 is frozen with these as its
  candidates; the frame spacing is ruled, and its first runs are being built.
- **The neutrino masses: a prediction on the record, and where they wait.** NU-GAPS-1, frozen before
  the measurement that decides it: the ratio of the two mass gaps is `33.3610`, with no input; today
  `33.32 +- 0.90`. The rule was found after the data and its fits count as zero. Two attempts to
  derive it from the walk found no derivation (`NU_DERIVE1_RESULTS.md`): the record has no read that
  moves through space, and nothing in the walk yet relates three generations (its exact symmetry has
  no element of order three). A read that meets a pattern periodically and damps it weakly gives rates
  in the ratio `1 : 2.0005 : 4.74`, the square roots of the measured masses, from the meeting
  interval alone; that is the lead carried to the keystone.

## The ground: what stands whether or not the walk does

- **A thing is what closes.** Closure as the definition of a thing is proved. A water molecule
  passed a closure test staked before the instrument existed (`893.8` fs against `834` fs, 0 of
  111). The price of closure above the bottom is derived (`W(b)` across 4,608 laws; `-C/R^9`).
  Persistence is rent (`0.435` of design transport held to `R = 4001`).
- **The kernel.** Tiers S0 to S4, a hand-written WebAssembly module refereed bit for bit.

*Ends it:* an error in a proof, a failed regeneration of a certified record, or a referee that
disagrees with the kernel.

## Floor 1: the walk and its top speed

*Paper 1. Written, blind-reviewed (third round 2026-12-07: major revision, on credit; no mathematical error found) and in revision.*

**The picture.** Put a dot of ink on a grid. A step is a smudge: it smears the dot both ways along one direction, one part sliding forward and the other back. A frame is five smudges: east-west by half a cell, north-south by half, up-down by a whole cell, north-south by half, east-west by half. Read the list backward and it is the same list, so the frame is its own mirror image. However you look at it, the ink is never more than one cell from where it began. Now make the two north-south smudges unequal. The frame is no longer its own mirror image: it has a hand, like a glove, and its ink runs further along one diagonal than along the grid lines.

**In plain words.** Cut space into cells and time into frames. In one frame a pattern steps through the three directions in the order 1, 2, 3, 2, 1. Then nothing moves faster than one cell per frame, in any direction, and that top speed is the speed of light. Take the two middle steps unequal and the walk moves faster along a diagonal than along an axis: only the mirror order has one top speed in every direction.

- **The palindrome is the one round, even-handed walk.** Make the two halves of the frame's
  middle direction unequal by `d` and the clock becomes exactly
  `cos w = cos k1 cos k2 cos k3 - sin k1 sin k3 sin(2 d k2)`, on all 32,768 modes at five
  offsets. The added term has a hand, of size `2 d` at leading order, and the beat keeps it
  (`0.994` of full size at `d = 1/2`). Along each direction nothing passes one cell per frame at
  any `d`, but only at `d = 0` is the top speed the same in every direction: an offset walk moves
  faster along a diagonal, `1.204` at `d = 0.05` and `sqrt(3/2) = 1.2247` at `d = 1/2`, which is the
  one-pass walk of the literature (`conformance/omega/OFFSET1_RESULTS.md`). The mirror order is
  Fillion-Gourdeau, MacLean and Laflamme's (2017), and the walk at `d = 0`, its clock and its bound of
  one cell per frame are Cedzich, Joye, Werner and Werner's (2024); so is the
  one-pass end at `d = 1/2` and its faster diagonal. The family between the two, its clock, the loss
  of the bound at every `d` but zero and the set where the top speed is reached are this record's
  (`PRIOR_ART.md`, "the walk's neighbours").

- **The speed limit.** Nothing on the walk is ever more than one cell per frame from where it
  started, along any direction, and the limit is reached. Stated as a state machine and
  model-checked with its planted break caught (`formal/tla/Frame.tla`).

*Checked in Lean:* `lean/CIRISHolon/OffsetWalk.lean` (`speed_bound`, `speed_eq_one_iff`); `StraightLine.lean`, step 1 (after `n` frames a site depends only on sites within `n` cells, and the edge is reached).

*Credit:* the walk itself, its clock `cos w = cos k1 cos k2 cos k3` and its speed bound, Cedzich, Joye, Werner and Werner (2024); the mirror order, Fillion-Gourdeau, MacLean and Laflamme (2017); the symmetric splitting, Strang (1968); the one-pass walk, Bialynicki-Birula (1994), Chandrashekar, Mlodinow and Brun.

*Ends it:* a momentum at `d = 0` with speed above one, or an error in the clock of the family.

## Floor 2: what comes back, and how fast it moves

*Paper 2. Written, blind-reviewed (third round 2026-12-07: minor revision; no mathematical error found) and in revision.*

**The picture.** Every pattern carries a hand on a dial, and each frame turns the hand by the same amount. For most patterns the hand never lands exactly on its starting mark again. For a few it clicks home: after 1, 2, 3, 4, 6, 8, 16 or 32 frames, and after no other number. The patterns whose hand takes 8, 16 or 32 frames run in straight lines along the grid at full speed. The ones that click home after 3 or 6 all drift at the same slower speed. The only ones that stay put are spinning a quarter turn each frame.

**In plain words.** Some patterns on the walk come back to exactly what they were. They can do so only after 1, 2, 3, 4, 6, 8, 16 or 32 frames. How long a pattern takes to come back sets how fast it moves: the long returns move at light's speed, the returns of 3 and 6 all move at one slower speed, and the only patterns at rest come back after 4.

- **Return.** A pattern on the walk can come back to itself only after 1, 2, 3, 4, 6, 8, 16 or
  32 frames. A pattern with any other period moves straight along one direction and is still in
  the other two: a theorem (paper 2), with the count of returning patterns for every even lattice.

- **How fast each return moves.** On the frame, the patterns that return after 3 or 6 frames all
  move at `0.816497 = sqrt(2/3)` of light's speed, those of 8, 16 and 32 at light's speed, and the
  368 at rest are all of period 4. On the beat nothing is at rest: the slowest returning pattern
  moves at `0.255122`, and periods 3 and 6 move at `0.324082` to `0.511443` and `0.272666` to
  `0.623391` (`conformance/omega/PERIOD_SPEEDS1_RESULTS.md`).

*Checked in Lean:* `StraightLine.lean`, steps 7 and 8 (each of the eight return times occurs; the speeds of the returning patterns).

*Credit:* the return times 1, 2, 3, 4, 6 are the crystallographic restriction, a classical theorem, and Niven's (1956); the walk and its clock, Cedzich, Joye, Werner and Werner (2024).

*Ends it:* a returning pattern with any other period on the 32-grid, or a period-3 pattern at another speed.

## Floor 3: the beat, the thirds and the charge between reads

*Paper 3. Written, blind-reviewed (third round 2026-12-07: minor revision; no mathematical error found) and in revision.*

**The picture.** Hold a cube by two opposite corners and rotate it a third of a turn. It looks the same, but the three directions have swapped places: east-west has become north-south, north-south has become up-down, up-down has become east-west. Do one frame, rotate, do the frame again, rotate, do it again. After three the cube is back and every direction has had every job once. That is a beat. Stop the count after one frame and you have a third of it; after two, two thirds. Three wires in a power line work the same way, each a third of a turn behind the last, and when all three are loaded alike nothing flows in the spare wire.

**In plain words.** One frame treats the three directions differently, so the world's cycle is three frames with the directions turned one place: a beat. A thing read after one frame, or after two, holds a third or two thirds of what a whole-beat read holds. That is charge in thirds. It works like a three-phase power line: one of each phase is a balanced load, and balanced loads are what we see.

**Identity is timing.** A particle's charge is where in the beat it is read: `Q = b - k/3`, with `b`
the beat bit and `k` the number of the three steps before the read. One way to choose none or all
of three steps and three ways to choose one or two: the leptons are single, the quarks come in
three, and the three are the three turns of the beat. Matter and antimatter are the two
directions of reading. Light is the path that is not read.

**Charge is exact because space is the same in its three directions.** A third is not a number
put in. It is one step of three alike. Only a set with one of each colour has a charge that no
uneven influence can move, and those are the sets that are seen.

- **Thirds.** A read after one or two of the beat's three frames leaves `0.333334` and `0.666666`
  of a whole-beat read.

- **Why the thirds are exact.** An influence that treats the three directions alike leaves the
  shares where they are (`0.000009`). An influence on one direction moves the share of the frame
  that holds that direction as its double step by `-2z` and each of the other two by `+z`, the
  same `z` for every direction to `0.4 %`, in proportion to its strength (`2.0000`).

- **Colour.** With colour read as which turn of the beat a thing rides, a charge does not depend
  on colour while the directions are alike (`1e-12`). A one-direction influence parts the three
  colours (`0.0037`), and a set with one of each colour keeps its whole charge: `0.00003` against
  `0.011` for three of one colour.

- **Upkeep.** A state that is not the walk's own costs `7.873 %` of itself per beat to hold, and
  when the upkeep stops it falls to half in 41 beats and to a hundredth in 340.

- **What a read between the words holds.** A frame has five places; a word is read at the first.
  A read along the diagonal of space holds no free pattern at a word and `12, 20, 20, 12` at the
  four places between, the same in each of the beat's three frames: 108 patterns, 54 of period 3
  and 54 of period 6, each persisting with overlap `0.999999999999`, each moving at its period's
  speed. The count is the same on a lattice of 16 and of 32. A read along one axis holds 504 free
  patterns and none of them between the words only; a read along a generic direction holds none.
  Of the 108, 36 are held at exactly one place, 60 at two and 12 at three
  (`conformance/omega/HELD_READS1_RESULTS.md`, `HELD_READS1B_RESULTS.md`).

- **The charge between the words.** The charge a held pattern answers with is the fraction of its
  own turn it has completed when the read falls, `F = cum / Phi`: a theorem of the charge carrier,
  confirmed on 2,450 reads in each of two views to `6e-6`, and the direction of the read drops out.
  Every such charge is an exact number of the form `(a + b sqrt 2) / c`. The 108 patterns fall
  into 36 groups of three that the walk cycles into one another, and every one of the 36 groups
  read together at a word leaves exact thirds. None of the lattice's 108 has charge exactly `1/3`
  at a word by itself. That is a fact about these 108 points: off the lattice the held patterns
  form a curve, the charge passes through a third along it, and every pattern moving along the
  diagonal holds a third (campaign 124). A pattern held at two or three places answers with the mean of its places' charges, for
  all 72 (`conformance/omega/HELD_CHARGE1_RESULTS.md`).

- **Ticks.** On the two-sector walk a read after `j` of a frame's `n` ticks leaves `b - j/n`, for
  `n` of 2, 4, 5 and 6 as for 3, to `0.2 %`.

- **The beat's nodes, exactly.** The beat's walk matrix is `+1` or `-1` at exactly 36 momenta, in closed
  form: the 8 corners of `{0, pi}^3`, the 8 points `(+-pi/2)^3`, 12 more on the axes at multiples of `pi/3`
  (on an axis the beat is a turn by three times the momentum), and 8 off the axes at an angle `theta` with
  `sin theta = cos^2 theta = 1/phi`, the golden ratio. Its symmetry is the tetrahedron's 24; the single
  frame has 8 nodes and the cube's 48 (`conformance/unify/lorentz3c_runs/geometry/NODES.md`).

**Matter between the words.** Read at a word, a group of three has a charge in thirds. Between
the words each of the 36 patterns held at one place carries its own exact share, 27 distinct
values: `1/8`, `(4 - sqrt 2)/32` and `(4 + sqrt 2)/32` at the second place of the first frame,
`(6 -+ sqrt 2)/32` at the third, `(8 -+ sqrt 2)/32` at the fourth, and so on through the beat.
These are charges off the thirds, on things that are never at rest and move at `0.27` to `0.62` of
light's speed. A swinging drive along one direction moves each pattern's share in step with the
share itself, for every pattern read. The wager here is that such patterns are things in the
world; their charges, given the walk, are derived.

**Holding costs.** What a thing is depends on when it is read, and a reading that is not the
walk's own is kept only by paying for it each beat.

*Checked in Lean:* `StraightLine.lean`, steps 2, 3 and 9 (the beat is carried to itself by the turn; exact thirds; the charge between reads).

*Credit:* changing the order of the directions from step to step, Strang (1968), Ryu, Jones and Frank (1995), and the time frames of Asbóth and Obuse (2013); three orderings as three colours and charge in thirds from three alike parts, Harari (1979) and Shupe (1979), Furey (2015) and Bilson-Thompson (2005); three-phase power, Tesla and Dolivo-Dobrovolsky.

*Ends it:* a free charge of one colour at rest, or a charge off a third on a thing at rest while space is alike in its directions.

## Floor 4: the interacting walk and the price of light's speed

*Paper 4. Owed; waits on the census's second resolution and the price stake.*

**The picture.** A walker crossing an empty square keeps full pace. In a crowd the walker is jostled and slows a little. On the beat the slowing is the same whichever way the walker heads: north, east or up. It does not grow when the paving stones are made smaller. Give light and the walker the same small allowance and they keep one pace. The same dance can be counted in more, smaller steps; counted in the fewest, from its own first step, it costs the most.

**In plain words.** Let the walking particle feel light. On the beat it slows by one number, `0.0205` for each unit of coupling, the same in all three directions, with nothing in it that grows as the grid is refined. One setting of that size gives the electron and light one speed. The geometry of the walk fixes the number. The same beat cut into more steps pays less; ours is the coarsest cut, read from its own start, and among cuts read that way it pays the most.

- **Where an interacting electron's speed can run.** At one loop the electron's speed against light's
  can grow as the logarithm of the regulator only where the photon is soft and the walk matrix is `+1`:
  the origin and six points on the axes. Each of the six carries
  `(4 sqrt 3 - 9)(9 ln 3 - 4) / 8 = -1.5247157` and its companions `-(0.1056761, 1.2657300, 1.8032305)` in
  units of `1 / (16 pi^2)`, derived, and measured as `-1.52471` and `-(0.10568, 1.26572, 1.80322)`. The `ln 3`
  is the electron's cone three times as wide as the photon's. At the origin the two cones are one cone
  and the logarithm is exactly zero (`geometry/RESIDUE1.md`, `RESIDUE2.md`).

- **Light's first band.** The photon's phase rises from zero to the top of its band on one surface, the
  fold, and the region inside it is fixed by the photon alone: on the beat a rounded body of volume
  `4.959683`, a fiftieth of the zone, holding the origin and none of the six points; on the single frame
  the whole zone (`geometry/REGION.md`).

- **The three directions, with interactions.** Moving the beat's last frame to the front changes the
  electron's self-energy by a term whose three turned copies cancel point by point, so on any region
  the turn of the axes leaves alone the three directions have one speed shift (`geometry/RESIDUE3.md`).

**Light lives in its first band, and there the walk prices its own speed of light.** With light in its
first band the interacting electron and light differ in speed by one number, the band price,
`X_F = 0.02051` for each unit of the coupling (`kappa = -0.810`): the same along the three directions to
`6e-9`, with no regulator in it, computed from the beat alone with nothing fitted
(`conformance/unify/LORENTZ3C_ROUTE_R.md`). One setting of that size gives the electron and light one
speed. The walk fixes the setting's size; what is chosen is the point at which it is read, and how the
price moves with that point is known in closed form: the origin's share is `2/3 + ln[a^2 / (b^2 + (3 p)^2)]`
in units of `1 / (16 pi^2)` for a reading at energies `a`, `b` and momentum `p` in units of the regulator. On the single frame the same electron alone is priced at `kappa = -3.063`, nearly four
times as much, and the frame with its partners at `-6.56`.

**The speed of light is locked at one loop.** The bar was set before the run: on the beat, no
regulator in the shift, the same in all three directions, and cancelled by one stated setting. The
band price meets each clause, and it has converged: `0.0204696`, `0.0205132` and `0.0205138` at the
second, third and fourth resolutions. The partners' loop on the beat also comes to one number,
`0.0103789` at the second resolution, alike in the three directions to `1e-12`; its staked reading
is the fourth resolution (`conformance/unify/LORENTZ3D_PROGRESS.md`). The lock is the
electron's against light's, at one loop, in the frame's own cut.

**The price depends on how the beat is cut, and the three directions stay alike in every cut.**
The same beat, with the same walk matrix to `1.6e-15`, cut into 6, 7 or 9 sub-steps in place of
the frame's own 5 and read from its own start, prices the electron at `0.018619`, `0.018403` and `0.018175` against `0.020470`
at the same resolution, each the same along the three directions to `2.1e-8` or better
(`conformance/unify/BEAT_SURVEY2_PART1_RESULTS.md`). At the third resolution the six-sub-step cut
pays `0.0186593` against the frame's `0.0205132`: the gap between cuts holds as the resolution rises. The finer cuts close on a price near `0.0178`.
So the walk has two marked prices, the frame's own and the fine cut's, and which the world pays is
a question the frame must answer. For the frame's own cut the price in units of `1 / (16 pi^2)` is
derived: `(2^5 / 3^2) ln 3 - 2/3`, `X_F = (16 ln 3 - 3) / (72 pi^2) = 0.0205144`: the coefficient
of `ln 3` reads `3.54911`, `3.55538` and `3.555463` at the second, third and fourth resolutions
against `32/9 = 3.555556`, `ln 3` is the electron's cone three times as wide as light's, and `2/3`
is the origin's share, and `2^5 / 3^2` is five bits read over three steps: all three pieces are
derived, and the integral is their test (PRICE-FORM-1 and PRICE-FORM-2 read it to `1e-6`). The count
belongs to the frame's own cut: the other cuts were staked to pay what their own counts give, and
they do not. Nine tenths of the
number is made in the thin layer where the band ends (`conformance/unify/LORENTZ3C_ROUTE_R.md`).
The beat taken in reverse order with its links mirrored pays the same price on each direction to
`5e-9`.

*Checked in Lean:* `StraightLine.lean`, step 12 (every cut is the same walk; five sub-steps is the least). The number `0.0205` is a numerical integral and is not in Lean.

*Credit:* the problem and its size, Collins, Perez, Sudarsky, Urrutia and Vucetich (2004); the direction-dependence of a one-pass walk, Mlodinow and Brun (2025).

*Ends it:* a price that grows with the regulator or differs by direction; the three runs are listed below.

## Floor 5: the sixteen

*Paper 5. Written, blind-reviewed (third round 2026-12-07: minor revision; no mathematical error found) and in revision.*

**The picture.** Five light switches in a row. Three say which of the beat's three frames come before the look, two say which beat. A rule lets only an even number be off. Count the settings that are left: sixteen. Sort them by how many of the first three are on, none, one, two or three, and they fall into groups of 1, 3, 3 and 1, twice over: the single particles and the ones that come in threes.

**In plain words.** A thing carries a word of five yes-or-no marks: three say which of the beat's three steps come before its read, two say which beat. One rule of evenness allows sixteen words. Sixteen is one family of matter, with the charges that are measured.

- **One generation.** Of the `132` small representations of the `30` simple Lie algebras searched,
  `4` are chiral and anomaly-free: SO(10)'s 16 and E6's 27 and their conjugates.

- **What is chosen and what is checked** (paper 5, after its blind review). The five-bit code is Baez
  and Huerta's, and the charge formula in bits is Hamilton and McMaken's (it follows from Baez and
  Huerta's table). The half of the table with the beat bit on is Harari and Shupe's table, and
  Furey's count over three. Read on the beat, colour is the one frame that comes after a thing's
  read and anticolour the one frame before it, and the count is how many frames come before its read. With a third of charge per
  frame, a unit of one beat and isospin on the beat bits chosen, the anomaly conditions are
  equivalent to the charges summing to zero, which fixes the constant as minus the mean read time.
  The other parity gives the conjugate generation, equally anomaly-free: the parity picks which set
  is called left-handed.

*Checked in Lean:* `StraightLine.lean`, step 6 (sixteen words, grouped 1, 3, 3, 1; the charge sums vanish).

*Credit:* the spinor of SO(10) as five signs, Wilczek and Zee (1982), and Mohapatra and Sakita (1980); one generation in it, Georgi (1975), and Fritzsch and Minkowski (1975); the five-bit code of a generation, Baez and Huerta (2010); the charge formula in bits, Hamilton and McMaken (2023); charge as a count over three, Harari (1979), Shupe (1979) and Furey (2015); the anomaly-free representations, Georgi and Glashow (1972), Okubo (1977), and Gürsey, Ramond and Sikivie (1976); the charges from the anomaly conditions, Geng and Marshak (1989), Minahan, Ramond and Warner (1990), Foot, Joshi, Lew and Volkas (1990), and Babu and Mohapatra (1989).

*Ends it:* a chiral, anomaly-free set of that size outside the four found, or a measured charge the sixteen words do not carry.

## Floor 6: matter over antimatter

*Paper 6. Written, blind-reviewed (third round 2026-12-07: major revision, on its physical premises; no mathematical error found) and in revision.*

**The picture.** Film one frame: a travel, then a look. Run the film backward and you see a look, then a travel. That backward film is the mirror walk, and it is antimatter. If the scene holds still while it is filmed, the film and its mirror image leave the same amount behind. If the scene is changing while it is filmed, they do not match, and what is left over is matter.

**In plain words.** A frame is a travel and then a read. Run it as a read and then a travel and you get the mirror walk, exactly: antimatter is matter's frame read backward. When the read changes from frame to frame, one order leaves more than the other. When it does not change, the excess is exactly zero. A universe that is changing makes more matter than antimatter.

- **Antimatter is matter's frame read backward.** The adjoint of travel-then-read is
  read-then-travel, exactly (`1e-19`). The two sectors sit one frame apart by that rule alone.

- **No change, no matter.** The excess of one sector over the other is first order in how fast
  the read changes, and exactly zero when it does not, in the three-direction walk as in the
  one-direction walk.

**Matter is what a changing read leaves.** The early universe's reads changed from frame to
frame; that, and nothing else, left more matter than antimatter. No phase in the neutrino mixing
is used.

- **The join as arithmetic.** `N n* = sqrt(3/8 pi) (M_Pl/v)^4 / h`, and the unification scale against
  the partner threshold as a table.

**The same count sets dark energy.** Closed on itself, with the measured horizon taken out of the
inputs and the lightest neutrino fed back until it stops moving, the walk at a cell of one Planck length gives a final horizon
`1.8899` times the measured one at tan beta of `48.9`, `1.4512` at `50` and `0.6367` at `55`. The measured
horizon lies inside that range. It puts the origin of matter at `1.08e16` to `1.86e16` GeV, where the
three forces meet, the lightest neutrino at `1.63` to `2.81` meV, and the three masses at `60.6` to
`62.1` meV. The record's energy is its heat: `E = T S` exactly for the final horizon, and the dark
energy share today is `0.6849`.

- **The premise.** The excess between the two orders is the first-order error of splitting one step
  into two, and it vanishes if time is continuous. It is physical because the frames are: that is the
  premise of the whole tower, stated here and not as a caveat.
- **Where it starts matters.** Started at the reheating ceiling with no heavy states, the excess comes
  out with the opposite sign on the fixed-duration frames the record uses (FIRST-HEAT-1, FH2: `-0.016`
  and `-0.52` of the thermal start where the textbook efficiency gives `+0.18` and `+0.65`). The
  excess depends on the heavy states being in equilibrium at the start, and does not forget its
  start even at strong washout. On frames spaced geometrically an empty start can keep the measured
  sign, so the spacing is part of the question. The model omits `Delta L = 2` washout, its largest
  gap. CONVERGENT FINDING, credited: initial conditions that survive strong washout through a
  direction the washout does not touch, Engelhard, Grossman, Nardi and Nir (hep-ph/0612187); sign
  effects from an empty start, Nardi, Nir, Roulet and Racker (hep-ph/0601084).

*Checked in Lean:* `StraightLine.lean`, steps 4 and 5 (the frame read backward is the mirror walk; no change, no excess).

*Credit:* antiparticles as particles run backward, Stueckelberg (1941) and Feynman (1949); the two orders of a split step and their first-order difference, Lie, Trotter (1959), Strang (1968) and Suzuki (1976); a start kept through a direction the washout does not touch, Engelhard, Grossman, Nardi and Nir (2007), and Bertuzzo, Di Bari and Marzola (2011); an excess with no CP phase in the decays, from a background odd under time reversal, Cohen and Kaplan (1987), and Bertolami, Colladay, Kostelecký and Potting (1997); the conditions for an excess, Sakharov (1967); leptogenesis, Fukugita and Yanagida (1986).

*Ends it:* an inverted neutrino ordering, a mass sum outside `60.6` to `62.1` meV, or a dark energy that changes (below).

## Floor 7: unification and the edge

*Paper 7. Owed; its records are banked; waits on the keystone.*

**The picture.** A long hallway with a wall at the far end. The hallway is one more direction than the three we walk in, and the wall is the edge of the sky. Far back down the hallway, where matter was made, the three forces are one strength. The smallest room in the building is a cell, and each cell on the wall keeps one mark.

**In plain words.** These fall out last. At the energy where the walk says matter was made, the three forces have one strength. From one measured mass the engine gives the top quark, the strong force and the proton to within a few per cent. The walk has one more direction than the three we see, with a wall across it at the horizon, and with the wall there the proton is safe.

- **The forces meet where matter was made.** The walk puts the origin of matter at `1.25e16` to
  `1.85e16` GeV, and at that scale the engine finds the three gauge couplings meeting at two loops, with
  partner particles at 833 to 2764 GeV on one particle content; at 3 TeV, `M_U = 1.044e16` GeV and
  `1/alpha_U = 26.03`. From one Yukawa coupling fixed by the tau mass it gives the top mass at `174.8`
  GeV (measured `172.57`), the strong coupling at `0.1196` (measured `0.1179`) and the proton mass at
  `0.977` GeV (measured `0.938`) (`GANTT3.md`, "In one paragraph"; `conformance/unify/`).
- **The proton.** One symmetry forbids its decay and no four-dimensional layout keeps it (0 of 1,726).
  A wall across one more direction, at the horizon, removes the cause: 3,649 of 3,851 versions solve and
  the proton is stable at tree level (`conformance/unify/TRIPLET_C1_RESULTS.md`).
- **The edge.** A cell two Planck lengths wide holds one unit of information and puts the horizon
  where it is measured; the measured width is `3.25` to `3.71` (`conformance/unify/CELL1_RESULTS.md`).
  Dark energy has two portions at every scale, a fixed core and a priced, organised portion
  (`OBJECT.md`, "Two portions").

- **Published work reproduced by our own code.** The two-loop running of the couplings (`23.297`
  against `23.28`), the anomaly-free `Z_4^R` charges, the standard expansion law.

*Checked in Lean:* `StraightLine.lean`, step 11 (the cell and the two portions). The running of the couplings is a numerical calculation and is not in Lean.

*Credit:* grand unification in SO(10) and its supersymmetric running, a published programme reproduced here (Georgi, Quinn and Weinberg 1974; Langacker and Polonsky 1993); the `Z_4^R` symmetry, Lee, Raby, Ratz and coauthors (2011); the boundary in place of the triplet, Kawamura (2001), and Hall and Nomura (2001); energy equals temperature times entropy on the horizon, Jacobson (1995), and Cai and Kim (2005).

*Ends it:* a measured tau coupling that excludes `0.5673`, or partner particles that cannot meet every bound at once (below).

## The frame against a smooth universe, counted fairly

Three columns: the minimal Standard Model with LambdaCDM; a smooth universe with supersymmetric SO(10)
and the seesaw; and the frame. *Input*: measured and put in. *Derived*: comes out. *Open*: not
explained. Confirmations of what the theories share count for all of them: the frame contains the
Standard Model's particles, charges and couplings and reproduces its running, so the measurements
that confirm that content confirm the frame as much as the others.

| | Standard Model | smooth GUT | frame |
|---|---|---|---|
| one top speed | postulated | postulated | derived (one cell per frame) |
| three directions alike | postulated | postulated | derived (the beat) |
| gauge group | input | chosen (SO(10)) | selected: 4 of 132 |
| one generation's hypercharges | input | derived | derived, read as timing |
| charge in thirds | open | derived | derived (three alike frames) |
| antiparticles | derived | derived | derived (frame read backward) |
| three families | input | input | open (campaign 36) |
| gauge couplings | 3 inputs | 2 inputs, `alpha_s` derived | 2 inputs, `alpha_s` derived |
| top and bottom from tau | input | derived | derived |
| other fermion masses, quark mixing, Higgs | input | input | input |
| strong CP (`theta_QCD`) | open | open | not addressed |
| neutrino masses exist | not addressed | derived (seesaw) | derived (seesaw) |
| neutrino mass values | input | input | lightest derived from the horizon; gap ratio frozen (`33.361`) |
| matter over antimatter | open | mechanism, size fitted by a CP phase | mechanism with no CP phase; size conditional; start is the first frame |
| dark energy | input | input | conditional (horizon join) |
| dark matter | open | candidate | candidate (inherited); relic density owed |
| proton stability | accidental | must be arranged | stable at tree level behind the wall |
| the early universe and its ripples | input | input | open (the first frame owes them) |

**The score over these 18 rows**, each row counted once (rows chosen by the session lead; scoring
rule: derived 1, partly ½, where partly means a candidate, a conditional result, or one input fewer):

| | derived | partly | input or postulated | open | score |
|---|---|---|---|---|---|
| Standard Model | 2 | 0 | 11 | 5 | 2 of 18 |
| smooth GUT | 5 | 3 | 9 | 1 | 6.5 of 18 |
| frame | 9 | 5 | 1 | 3 | 11.5 of 18 |

The frame's lead is the rows only frames give: one top speed, the alike directions, proton
stability behind the wall, and part credit for dark energy and the lightest neutrino. It trails
where it leaves open what the others put in: three families and the early universe. The score is
indicative; a reviewer fixing the rows blind, and a Bayes factor over them, would make it a number
others accept. The frame alone carries
one counterterm, the electron's slowing of `0.0205`, whose size the walk computes with nothing fitted
(converged over four resolutions; its closed form is derived, `32/9` being five bits over three
steps, and PRICE-FORM-1 and PRICE-FORM-2 test it to `1e-6`); it is an output to be cancelled, not a free parameter. Its other inputs are observed or counted, not
inserted: the cell is the Planck length, built from measured `G`, `hbar` and `c`; tan beta near 49 is
fixed by the measured top and bottom masses; `c` and `d` are standard conversion factors carried with
their uncertainty; the particle count is counted. It carries one internal tension, the record's
second estimate of the cell (`3.25` to `3.71` Planck lengths from the entanglement per cell, CELL1),
which puts the horizon out of band, and it shares unseen superpartners with the smooth GUT.

**Stated plainly:** with the confirmed overlap counted for all, the frame is favoured over a smooth
universe on explanatory economy: it derives the speed of light, the alike directions, the thirds
and a matter mechanism without a fitted CP phase, which a smooth theory must put in. Not yet
"strongly": the frame's conditional results are costs; no Bayes factor has been
computed; the rows should be fixed by someone else. The sharpest way to make it strong is to confirm
a frame-only prediction.

## Where the frame and a smooth universe disagree: the only tests that separate them

| | the frame | a smooth theory | the test |
|---|---|---|---|
| ratio of the neutrino mass gaps | `33.361`, frozen (NU-GAPS-1) | any value, fitted | the first result at 0.5 % precision |
| lightest neutrino and the sum | `2.24` meV, sum `61.37` meV | from 0; sum from `58.8` meV | cosmology's sum bound, now at `59` to `65` meV |
| proton decay | stable at tree level behind the wall | supersymmetric SO(10): `p -> K+ nu-bar` near `1e34` years | Hyper-Kamiokande, DUNE; a sighting counts against the frame |
| primordial gravitational waves | a hot first frame: `r` near zero unless the epoch is squeezed | inflation: typically `1e-3` to `1e-2` | LiteBIRD, CMB-S4; a detection counts against the frame's start as written |
| charge off the thirds | only on things in motion, at one of 27 exact shares | never | fractional-charge searches |
| how matter was made | step order, no CP phase | a CP phase in heavy decays | no clean test yet (campaign 117, candidate F) |

Shared, and so not tests of frames: superpartners near 0.8 to 2.8 TeV with tan beta near 49; dark
energy with `w = -1`; Majorana neutrinos.

## On the record, outside the seven papers

- **Two frames that do not commute make an AND gate.** Two half-turns 45 degrees apart, undone in
  turn, leave a half-turn about the third direction; the walk holds the eighth-turn that carries
  one onto another, so the step repeats. Frames of the walk's grid run a tree of NAND gates of
  depth `d` on one two-component thing in `6 * 4^d - 5` frames, exactly, on every input to depth 4
  and on 65,538 at depth 5. The 4-grid cannot (its frames form a group of 8, which is solvable);
  the 8-grid can. That is the class NC1, inside P (`conformance/omega/BARRINGTON1_RESULTS.md`;
  Barrington 1989, Ablayev, Moore and Pollett 2002).
  The line past this result is held by the lead.
- **The speed limit is a setting.** Turn the walk a fraction further along one direction and its speed
  limit along that direction is one plus that fraction; 300 patterns each cover more ground per frame,
  `0.091683` to `0.666550` of light's speed per unit of turn, with momentum unchanged
  (`conformance/omega/DRIFT1_STAKE.md`; `lean/CIRISHolon/Drive.lean`; campaigns 110 to 112).

## What would end the frame, each a run or a measurement

- **The interacting electron's speed.** The limit itself is on floor 1, and floor 4 holds the proof that the
  band price is one number. Three runs can end it. The staked regulator ladder on the second instrument
  must read `0.02051` on the first band (`LORENTZ3C_AMEND3.md`, S11). The partners' loop on the beat,
  one number alike in the three directions at the second resolution, must stay so at the third; on the
  single frame the partners doubled the price. And one setting must still be enough at two loops. The frame's own cut has its own two: the
  band's integral, `-6.13565` at the fourth resolution, must stay between `-6.1360` and `-6.1356` as the
  resolution rises and close on `-6.135808`, and the prices of the other cuts must follow one rule,
  written down before the next cut is run. The setting is stated openly: without it the
  electron would trail light by `2.5e-3` at the record's coupling, which measurement excludes by many
  orders, so it must hold to that precision. If any of the three runs gives a price that grows with
  the regulator or differs by direction, the grid is not the world's. The read model's turn is zero at
  one node of the 36, the node with one speed in all three directions; the other 35 lose flavour
  coherence with a half-life of `142` beats (`NODES_READ1_RESULTS.md`), and the turning law must be the
  walk's own.
- **A fractional charge at rest.** A free particle of one colour at rest, or a charge off a third
  on a thing at rest while space is measured alike in its directions, ends the reading of charge
  and colour. The patterns between the words are off the thirds and are never at rest; a charge
  off the thirds seen in motion must be one of their 27 exact shares, or the mean of two or three
  of them, and move in their range of speeds.
- **The neutrino.** The two neutral words are one moment of the walk, so the neutrino is its own
  antiparticle. An inverted ordering, a measured sum outside `60.6` to `62.1` meV, an upper
  bound below `60.6` meV in two independent combinations of data, or a neutrino shown to differ
  from its antiparticle ends the join. Of three published bounds one, `59.2` meV, is below the
  range today and two, `64.2` and `65.4` meV, are above it.
- **Dark energy that changes.** The frame has `w = -1`. An evolving `w` established in two
  independent combinations ends it.
- **What it runs from.** The excess needs the heavy states filled at a start at the Planck scale, the
  walk's first frame. If the walk's earliest epoch, once written, gives gravitational waves or
  large-scale ripples the CMB excludes, the mechanism has no start (campaign 117).
- **Three families.** If the walk cannot give three generations, the neutrino masses and the heavy
  spectrum stay inputs and the tower does not close (campaign 36).
- **The reader.** The frame needs a tau Yukawa at unification of about `0.5673` or above, the value
  the engine's running gives at tan beta of about 49. A measured value that excludes it ends the
  closed loop.
- **One spectrum.** The partners that give the right bottom mass must also meet the gravitino
  bound, the Higgs mass and the heavy-Higgs searches.

## The thirteen public questions, where each stands

The announcement of 2 December 2026 listed thirteen open questions. Each is answered here from the
newest record. A question that is still open is a campaign, named with what it must show.

| | question | where it stands | what is owed |
|---|---|---|---|
| 1 | The speed of light | On the beat, with light in its first band, the interacting electron's slowing is one number, `0.0205138`, alike in the three directions, with no regulator in it, and one setting cancels it. The partners add `0.0103790`, also alike (`LORENTZ3C_ROUTE_R.md`, `LORENTZ3D_PROGRESS.md`). On the single frame the slowing was `kappa = -3.063` and not alike. | The setting derived, not put in; one setting holding at two loops; the second instrument's ladder; which cut of the beat is ours (`0.0205` for five sub-steps, `0.0187` for six). |
| 2 | Dark energy | `w = -1`. The record's organised portion is 4 to 12 orders too small to make the surveys' hint (`TIERS.md`, "Two portions"). | The number at which the frame counts as ruled out, written before the next survey release. |
| 3 | The proton | In four dimensions the proton lives `6.6e26` years, `1.4e5` short of the bound, and no four-dimensional layout keeps the one symmetry that forbids the decay (0 of 1,726). A boundary at the horizon removes the triplet: 3,649 of 3,851 spectra solve and the proton is stable at tree level on the horizon wall (`TRIPLET_C1_RESULTS.md`). | The boundary route beyond tree level. |
| 4 | The first heat | The origin of matter sits at `3.91` times the reheating bound for a cell of one Planck length and `1.34` times at the measured width of `3.53` (`CELL_WIDTH1_RESULTS.md`). From an empty bath at that bound the excess reverses sign on the fixed-duration frames (`FIRST_HEAT1_RESULTS.md`). | What puts the heavy states in equilibrium at the start (campaign 117); the walk's own gravitational waves (campaign 55). |
| 5 | The horizon's inputs | Closed. With the measured horizon out of the inputs the loop gives `1.8899`, `1.4512` and `0.6367` of the measured horizon at tan beta `48.9`, `50`, `55` (`FRAME_CHECKS1_RESULTS.md`). | See 9. |
| 6 | The horizon as a test | With the tau coupling and the dilution each drawn within 15 %, the factor-of-two band holds in `0.5085` of 100,000 draws; the median is `1.975` (`JOIN_UNCERT1_RUN.txt`). | Measured widths for the two inputs in place of the 15 %. |
| 7 | How matter was made | The model's arithmetic agrees with the standard Boltzmann treatment to a ratio of `0.83` to `0.90` (`BARYO_REPRO0_RESULTS.md`). | The full kinetic comparison (campaign 57). |
| 8 | One set of values | Not yet one table. | The joint scan with the Higgs mass, heavy-Higgs and rare-B limits, relic density and gravitino bound (campaigns 59, 73). |
| 9 | The size of a cell | Measured: `3.25` to `3.71` Planck lengths, central `3.53` (`CELL1_RESULTS.md`). The horizon range of question 5 is for a width of one. At `3.53` the predicted horizon is `0.2262` of the measured one; a width near two fits it. | Which length is the cell: one statement that fits the horizon, the temperature and the measurement together. |
| 10 | Where the inputs came from | Inputs and limits opened at their primary sources (`sources/SOURCES1.md`, `SOURCES2.md`). | Reruns on the newest neutrino fit and tau mass (campaign 64); two factors still from memory. |
| 11 | Neutrino masses | The sum is `60.6` to `62.1` meV. Of three published bounds one, `59.2` meV, is below it and two are above. | The bound recomputed with the frame's own perturbations (campaign 58). |
| 12 | No outside check | One outside reader, Drake Stapleton, rebuilt the code on his own machines on 2 December 2026 (issue 138) and confirmed the proofs (1,257 declarations), the kernel's gates (32 of 32) and the engine's tests (306). | A physics result reproduced by someone outside. |
| 13 | Particle colliders | Of 3,851 spectra, 3,440 pass the coloured-partner cut and 2,263 have a neutral lightest partner; the window is `833` to `2,764` GeV (`ONE_CONTENT1_RESULTS.md`). | Heavy-Higgs searches, the 1,588 spectra with a charged lightest partner, the Higgs mass, relic density. |

The announcement also said the rule that puts each particle in its place was not derived. The
charge of a word is exact, and between the words the charge is derived
(`HELD_CHARGE1_RESULTS.md`). The rule that puts each particle at its word is campaigns 82, 90 and 107.

New since the announcement: which cut of the beat is ours and how many readings one braid holds
(`WORLDS_CENSUS1_STAKE.md`); why the size of a pattern's answer to a drive is not set by its total
turn alone (`HELD_CHARGE1_RESULTS.md`); what a one-direction drive does to speeds and whether a local
process can make one (`DRIFT1_STAKE.md`).

## What no floor says

That the world is a device, or a likeness of another world. The read is a meeting between
things, the record is kept at the world's own edge, and the engine is the project's instrument.
