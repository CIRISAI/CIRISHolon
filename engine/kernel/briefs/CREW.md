# Brief 52: the crew's walk

Build mode. It fixes the one rule that every later read of many walkers stands on (`GANTT.md` A14). It asks for no new
kernel. `engine/kernel/kernel_walkers_simd.wasm` (15,285 bytes, sha256 `40908bcdb86fd179636f23b6d7d721f62f225104c64c478dae768202aecb63a8`)
multiplies the spins of walkers that share a place by a matrix its host writes, and the ruled rule is such a matrix.
`SPEC_READER.md` names that kernel the instrument for "a word or a reader bit on a walker". So the build is a host with
its tables, a referee for the two operations it calls, a gate and its planted faults. A model of part 4 has run: a host,
a second writing of the rule taken from the Lean statements alone, and the two operations in plain doubles. It ran every
test of part 5 and every planted fault, with its own plain arithmetic in the referee's place. It is no referee and it
made no pin. This file is edited in place as the build learns.

## 1. What it does

- **It carries a crew.** One to six walkers are one state. Each walker has its own charge and its own reader's mark.
- **At every hop it does two things.** Every walker hops. Then each set of walkers that share a place is turned once:
  each walker is read by its reader, and each pair reads each other, both by the words' law for that frame. A walker
  alone, or apart from the rest, is read by its own reader and by nothing else.
- **It puts any field on the links**, different at every link and at every hop, through a second set of tables.
- **It holds the crew three ways:** every place of the box, one parity class of the box, or places relative to the last
  walker at any total momentum.
- **Its demo.** Two packets run into each other and pass. The page draws both, frame by frame, beside one number: how
  much of the pair is missed when each is described alone, `1 − tr ρ₁²`. In the model it reads `4.1e-5`, `1.4e-4`,
  `3.1e-4`, `4.7e-4`, `6.0e-4`, `7.5e-4` over six frames. With the meeting switched off it stays under `3.7e-14`, at
  the start and at every frame.
- **What it hands up.** The digest that A14 asks for. The ruled table for the kernel's response calls, which B7a needs.
  The carrier for the signal bound (B15a) and for the charge current (B17a).
- **Not in it, each a question of its own.** A step of the links' own (B7b). A filled sea (A11, A6). The source `B_w`
  (B17a). Walkers made or lost. More than six walkers. A GPU twin.

**The set, the reader, the joint.**

| misfit | what holds here |
|---|---|
| M-LONE-READ-FOR-A-JOINT | the state is the crew's. One walker's answer is a trace over the others, formed by the host from the whole state. |
| M-READER-LEFT-OUT | every reader is in, as a mark. A run at one choice of marks is one term of a mean; `2^N` runs hold a reader for each walker, and two runs hold one reader for all. No run at one mark is reported as the crew's. |
| M-JOINT-NOT-MEASURED | the demo's number is the joint, and ENCOUNTER-1's and ENCOUNTER-2's joint rows are remade by G3. |

## 2. Basis and justification

**It is a build** by `BUILD_MODE.md` section 1. The rule is ruled and proved, the kernel is certified, and the model ran
the tests. The Lean files named here stand on the branch `claude/state-2027-01-02`.

| what the build stands on | number | where | standing |
|---|---|---|---|
| the rule at every number of walkers: the meeting of each pair that shares a place, and each walker's own read | exact | `CrewMeet.crewRuleOn` 706, `crewMeet_census` 492 | library |
| the order of the meeting and the reads is no choice | exact | `CrewMeet.crewRule_order` 745 | library |
| apart or alone, each is read by itself | exact | `CrewMeet.crewRule_apart` 752, `crewRule_lone` 758 | library |
| the readers in marks: the crew's walk is a walk with no reader, each spin turned the way its mark says | exact, every field, every table | `CrewReader.markRule` 789, `markWalk` 820, `walk_inMarks` 828 | library |
| one reader for walkers that are alike is the mean of two runs | exact | `CrewReader.as_one_mean` 882, `marks_by_word` 979 | library |
| nothing reads a balanced set, the reader included: a word's read is its charge times one number, one reader reads every word, and the strength of a pair is a form in the two charges | exact | ruled 2 January 2027; `ReadCharge.read_one_charge`, `one_reader`, `CrewCharge.silent_iff_form` | ruling and library |
| in a frame a word is read whole or not at all, and two words meet at the read's own turn in the frames in which both are read | exact | `ReadCharge.whole_or_none`, `meets_at_its_read`, `frames_met` | library |
| the tables of part 4 are that rule, place by place, and the program run back returns the start | exact, every table | `CrewTables.rule_by_places`, `program_is_walk`, `back_returns` | library |
| turning the links and the walkers together changes nothing; Gauss's law is kept | exact | `CrewMeet.crew_gauge` 1096, `crew_commutes` 1106 | library |
| a hop carries its charge through each link on its way, and the charge at a place changes by what came less what went | exact | `CrewCurrent.beat_local_law` 1384 | library |
| nothing is felt from beyond the reach | exact | `CrewSignal.no_signal` 1563, `record_no_signal` 1624 | library |
| the record's contact is this meeting, at one strength for a pair whose exchange keeps the state and another for a pair whose exchange turns its sign | exact | `CrewContact.contact_walk_two` 700, `contact_walk_kind` 650 | library |
| the kernel: one, two and four workers give the same bytes; the reverse beat returns the start | `4.23e-17` | `RCA_N_WALKER_RESULTS.md` | run |
| relative places stand for the whole box at total momentum zero; the response calls match differences | `2.43e-17`; `3.30e-8` | `RCA_CLUSTER_RESULTS.md` | run |

**What the model read**, on this machine, one process:

| | number |
|---|---|
| the two operations in plain doubles beside the kernel, after every operation, 15 cases, there and back | 0 of 67,916,400 doubles differ |
| the rule beside its second writing, one beat, one to six walkers, at most 16,777,216 amplitudes | 2-norm `4.3e-16` to `2.7e-15` |
| ENCOUNTER-1's committed rows that this rule can hold, 224 of 607 | largest difference `3.3e-13`, its bars `2.2e-12` for one walker and `1.0e-11` for two |
| ENCOUNTER-2's committed rows, 900 of 940 | largest difference `6.7e-14`, its bar `2.66e-11` |
| the record's contact beside the ruled meeting at its own strength, two and three walkers | 2-norm `1.1e-16` to `6.9e-16`; at the other kind's strength `4.0e-2` to `5.8e-1` |

The rows left out are no rule of walkers that share a place: a meeting along the whole line of a hop, a meeting between
one walker's hop and the other's, a reader traced inside the beat, and two orders of the pairs' turns, which one matrix
does not have.

**The arithmetic of the stores.** One parity class of side `L` holds `(L/2)³` places a walker. Amplitudes are
`(2 (L/2)³)^N`; relative places divide that by `(L/2)³`. Two states of 16 bytes an amplitude are held.

| walkers, side | held as | amplitudes | both states | a beat, one worker | a beat, four workers |
|---|---|---:|---:|---:|---:|
| 2, 12 | class | 186,624 | 5.7 MB | 108 ms | |
| 3, 6 | class | 157,464 | 4.8 MB | 131 ms | 41 ms |
| 3, 8 | class | 2,097,152 | 64 MB | 1,965 ms | 478 ms |
| 4, 6 | class | 8,503,056 | 260 MB | 17,657 ms | 2,636 ms |
| 4, 8 | relative | 4,194,304 | 128 MB | | 1,287 ms |
| 2, 24 | class | 11,943,936 | 365 MB | | 1,926 ms |
| 3, 24 | relative | 23,887,872 | 729 MB | | 5,891 ms |

Three walkers on the class of side 12 hold 80,621,568 amplitudes, and both states fit the 3 GiB the module's memory is bounded at.
An odd side `M` is the even class of side `2M`.

## 3. Choices made here

Each is the research lead's to overrule.

1. **No new module.** The kernel's bytes stand. `U_RCA` is two digests: the kernel's, and the tables' of part 4.
2. **One matrix for each set of walkers on a place**, and not one factor after another. The reads and the pairs commute,
   so the product has no order in the rule; one matrix leaves it none in the arithmetic.
3. **The readers are marks.** The host runs marks and takes means. One reader for all is the default: nothing reads a
   balanced set, the reader included (`conformance/unify/SILENCE_RULING_2027-01-02.md`), so one reader reads every word
   (`ReadCharge.one_reader`). A mark for each word, and a mark made fresh at every hop, are runs of the same program.
4. **Turns come in as pairs of doubles**, a cosine and a sine, pinned. The host forms no sine, so the tables have the
   same bits on every engine. The nearest doubles of `π/60` are `0.9986295347545738` and `0.052335956242943835`; Node's
   own sine returns the double beside the second.
5. **The strengths and the reads are tables that come in, one a frame of the beat.** The default is the law of the words in
   part 4: in each frame a word is read whole or not at all, and two words meet where both are read, at the read's own
   turn (`ReadCharge.whole_or_none`, `meets_at_its_read`). Which charges the reader reads is open. A ruling on it changes
   the tables and no line of code.
6. **The links act at the walker's new place**, as one matrix of its own spin. A field at every link costs one pass more
   a walker for each 255 places.
7. **The referee is in Rust**, for the two operations and for the tables' arithmetic.

## 4. Build, precisely

**Files.** The host `engine/kernel/crew.mjs`. The second writing of the rule `engine/kernel/crew_second.mjs`, made from the
Lean statements alone. The referee `engine/crates/holon-kernel-ref/src/crew.rs`, its test file `tests/crew_ref.rs` and its
pin writer `examples/pin_crew.rs`. The pins `engine/kernel/pins_crew.json`, with `PINS_CREW_SHAPE.md` and
`pins_crew.sha256`. The gate `engine/kernel/gate_crew.mjs`, the planted faults `engine/kernel/plants_crew.mjs`, the results
`engine/kernel/CREW_RESULTS.md`.

**The state.** Interleaved little-endian doubles, real then imaginary, index `c + 2^N (s_1 + V s_2 + V² s_3 …)`,
`s = x + S (y + S z)`, `S` the side held and `V = S³`. `c` holds the spins, the first walker's the high bit. On relative
places the last walker has no place and the others' are taken from it, so `V^(N−1)` places stand in `V^N`'s stead. A class
of a box of even side `L` has `S = L/2`.

**The beat** is fifteen hops `(axis, weight)`, five a frame:
`0,1  1,1  2,2  1,1  0,1`, then `1,1  2,1  0,2  2,1  1,1`, then `2,1  0,1  1,2  0,1  2,1`.

**A law** holds one turn for each walker's read and one for each pair's meeting. A turn is a cosine and a sine. The host takes
one law for the beat, or three, one a frame, or fifteen, one a hop. Marks come as one list for the run, or as fifteen, one a hop.

**The law of the words** is the default. A word is five bits: the steps of frames 0, 1 and 2, the beat, and the second weak
bit (`StraightLine.Word`). Count a set bit as `1` and any other as `−1`. In frame `f` a word is read
`r_f = (beat + step_f) / 2`: one of `1`, `0`, `−1`. With `C = 0.9986295347545738` and `S = 0.052335956242943835` its read in
that frame is the turn `(C, r_f S)`, and `(1, 0)` where `r_f = 0`. Two words meet by `(C, r_f r'_f S)`, and by `(1, 0)` where
either is `0`. An antiparticle is its word with every bit turned over. A charge comes in with the word and nowhere else.

| word | its bits | read in frames 0, 1, 2 |
|---|---|---|
| electron | `0 0 0 0 1` | `−1 −1 −1` |
| neutrino | `0 0 0 1 0` | `0 0 0` |
| up, colour `c` | step `c` 0 and the other two 1, then `1 0` | `1`, and `0` in frame `c` |
| down, colour `c` | step `c` 0 and the other two 1, then `0 1` | `0`, and `−1` in frame `c` |
| positron | `1 1 1 1 0` | `1 1 1` |

**Memory**, in bytes, one shared memory of at least 160 pages:

| at | what |
|---|---|
| `0xa00000` | two counters the workers wait on |
| `0xa01000` | a worker's scratch, 1,024 bytes each |
| `0xa04000` | the tables: the rule's blocks, then the links' |
| after them, on a multiple of 64 | the groups: 32-bit words, one a place of the crew for each pass |
| after them, on a multiple of 64 | the two states, one right after the other |

**A block** stands for one law with one list of marks. The blocks come in the order of the first hop that takes them, and
hops whose law and marks are the same, double for double, share one. A block is two indices of 256 words, the way out and
the way back, and then, for each set of walkers in rising order of its byte, the set's record out and its record back. A
set's byte has bit `2^(N−k)` for its `k`-th walker, `k` from 1. Word `b` of an index is the address of the record of the
set of byte `b`, and 0 where there is none.

**A record** of a set of `n` walkers, `d = 2^n`: one word, `32 d`; twelve bytes of 0; then a row for each of the `2^N` lanes
in rising order, `d` entries of 32 bytes. Entry `j` of lane `l` is one word, `16 l'`; twelve bytes of 0; and two doubles. `i`
is what `l` has on the set's bits and `l'` is `l` with the set's bits made `j`, the set's first walker the high bit of `i`
and of `j`. Out, the doubles are the matrix's at row `i`, column `j`. Back, they are its doubles at row `j`, column `i`, the
imaginary part with its sign changed, a zero's too.

**The matrix of a set** of `n` walkers, in rising order, the first the high bit. `R = 0.5773502691896257` is the nearest double to
`1/√3`, and with `k = R` for `+`, `k = −R` for `−`, the half of the line `A = (σx + σy + σz)/√3` is

`P = [[((1 + k)·0.5, 0), (k·0.5, −k·0.5)], [(k·0.5, k·0.5), ((1 − k)·0.5, 0)]]`.

The matrix starts at 0. For each sign string `e`, from `0` to `2^n − 1`, a bit 0 for `+`, the first walker's the high bit:

1. `z = (1, 0)`. For each walker of the set, in order, `z` is multiplied by `(c, −m e s)`: its read's two doubles, `m = −1`
   when its mark is set and `1` when not, `e` its sign.
2. For each pair `k < l` of the set, `k` in order and then `l`, `z` is multiplied by `(c, −e_k e_l s)`: the pair's two doubles.
3. For each row and then each column, `v = z` is multiplied by the entry of each walker's `P` at its own bit of the row and
   of the column, walker by walker, and added to the entry.

A product of `a` and then `b` is `(a.re b.re + (−a.im) b.im, a.im b.re + a.re b.im)`, each side two products and one sum.

**A group word** of a place of the crew names the sets of walkers that stand together there, a byte each, in the order of each
set's first walker, four to a pass. Of the sets in one word the first has the highest byte that is used. Four walkers take
one pass; five and six take two, and the second's word is 0 where there are four sets or fewer.

**The links.** With a field on, each walker `j` at each hop `h` and each new place `s` has a 2 by 2 matrix that comes in, rows
then columns. The links' tables follow the rule's blocks: for each hop, each walker and each run of 255 places, two indices,
out and back, and then for each place of the run, in order, the record of the walker alone with that matrix, out and back,
at word `1 + s − 255 b` of run `b`. Their groups follow the rule's: for each walker and each run, the word is `1 + s − 255 b`
where the walker's place is in the run, and 0 where it is not.

**A hop, out**, `(a, w)`:

1. For each walker in order: `nw_shift` from one state to the other, and the two states change names; then, with a field on,
   `nw_collide` with that hop's and walker's tables, run by run.
2. `nw_collide` with the tables of the hop's law and marks, pass by pass.

**A hop, back**: step 2 with the indices for the way back, pass by pass, first to last; then the walkers last to first, the
links' `nw_collide` with the indices for the way back, run by run, first to last, and then `nw_shift` with `inv = 1`. A beat
back takes the hops last to first. **An operation** is one call of the module: a shift, a run of links or a pass.

**The two calls**, as `src_contact_simd/walkers.wat` has them, `bytes = 16 · 2^N`:

- `nw_shift(src, dst, first, last, stride, S, a, lo, hi, inv, bytes, 16 · 2^(N−j), relative, angle)`, `j` from 1, `stride =
  V^(j−1) S^a`. On a box `lo = hi = w`. On a class a weight of two has `lo = hi = 1`; a weight of one has `lo = p_a` and
  `hi = 1 − p_a`, where `p_a` is 0 when a beat starts, out or back, and turns over after each hop of weight one along `a`.
  `relative` and `angle` are 0, except for the last walker on relative places: there `stride = S^a`, `relative = N` and
  `angle = −K_a · w` on the way out and `+K_a · w` on the way back, `K` the total momentum an axis: with `inv = 1` the call
  exchanges its two sources and keeps the phase it is given. The cosine and sine are the kernel's own text's.
- `nw_collide(src, first, last, bytes, groups, index, scratch)`.

**The digest of the rule.** One `sha256` over the bytes of the rule's blocks from `0xa04000`, of these crews one after another,
each built as if alone: for each `N` from 1 to 6, `N` electrons with all marks 0 and then with each walker's mark set alone,
in order; then up 0, up 1, down 2, electron, neutrino, positron with marks `0 1 0 1 0 1`, which has three blocks.

**Refusals**, eight, before a byte is written: another digest of the kernel; fewer than one or more than six walkers; a class
of an odd side; a box of side 1, which a hop of two places leaves; a field on relative places; a number of laws that is not
one, three or fifteen, or of lists of marks that is not one or fifteen; a turn whose squares do not sum to one within
`1e-15`; two states with their tables past 3 GiB, the 49,152 pages the module's own memory is bounded at.

**Scripts for the pins.** The generator is `x ← (1103515245 x + 12345) mod 2^31`, and it gives `x / 2^31 − 1/2` after each step. A
start is the state's doubles in order, one step each, from its seed. A script runs one beat out and one back. Its pins are
the `sha256` of its tables (from `0xa04000` to the end of the last record), of its groups, of its start, and of its state after
every operation; for five and six walkers after every hop.

| script | the crew | held as | marks | seed |
|---|---|---|---|---|
| S1 | electron | box of side 3 | `1` | 11 |
| S2 | electron, positron, in the field below | box of side 3 | `0 1` | 12 |
| S3 | electron, electron | class of side 6 | `1 1` | 13 |
| S4 | up 0, up 1, down 2 | box of side 3 | `0 1 0` | 14 |
| S5 | electron, up 1, down 1, at total momentum `K_a = ((2 · π) · n_a) / 6`, `n = (1, 2, 3)` | relative places of the class of side 6 | `1 0 1` | 15 |
| S6 | electron, up 0, down 0, neutrino | box of side 2 | `0 1 1 0` | 16 |
| S7 | positron, up 0, up 1, down 2, electron | class of side 4 | `0 1 0 0 1` | 17 |
| S8 | up 0, up 1, down 2, electron, neutrino, positron | relative places of the class of side 4, `K = 0` | `0 1 0 1 0 1` | 18 |
| S9 | electron, electron, with fifteen laws and fifteen lists of marks | box of side 3 | below | 19 |

- **The field of S2**, a generator of its own from seed 102. For each hop, each walker, each place in order, two turns `z₊` then
  `z₋`: with `t = x / 2^31` after one step and `n = 1 + t t`, a turn is `((1 − t t) / n, (t + t) / n)`. With `u = (z₊ + z₋)·0.5` and
  `v = (z₊ − z₋)·0.5`, part by part, the matrix is `[[u, v], [v, u]]` for a hop along axis 0, `[[u, (v.im, −v.re)], [(−v.im, v.re), u]]`
  along axis 1 and `[[z₊, 0], [0, z₋]]` along axis 2.
- **S9.** Every hop has the law of the words, but at hop 7 (from 0) the first walker's read is `(0.8, 0.6)` and the pair's meeting
  `(0.6, −0.8)`. The marks are from a generator of its own, seed 109: for each hop and each walker in order one step, and the
  mark is set where `x ≥ 2^30`.

## 5. Done when

`node gate_crew.mjs`, run twice with every line equal but the cost's. `--host <path>` reads another host, for the planted
faults; `--first-red` ends at the first red test; `--no-cost` leaves G13 out and says so.

| test | green iff | planted fault, and what the model read |
|---|---|---|
| G1 bits | every `sha256` of `pins_crew.json` is the host's: the rule's digest, and each script's tables, groups, start and state after every operation | one double of one table one unit in the last place off: in the model 33 of 5,832 doubles differ |
| G2 rule | the host equals the second writing within the sum of both sides' rounding terms, formed from the run's own counts; the host's side is `3.9e-13` at three walkers; one to six walkers, under one law, under the law of the words and under fifteen | a mark turned over `6.0e-1`; a pair turned the other way `5.9e-2`; a pair left out where three meet `7.8e-3`; no read where two share a place `1.1e-1`; one hop's turn off by `1e-12`: `1.7e-12`, where the rule reads `8.9e-16` |
| G3 record | ENCOUNTER-1's 224 rows and ENCOUNTER-2's 900 rows within their own bars | of the 900, past the bar: a pair turned the other way 675; no read where two share a place 738; a pair left out where three meet 418; a mark turned over 80. A turn off by `1e-9` moves no row past it, so G2 holds the size of a turn |
| G4 links | the walk in any field equals the second writing; turning the links and the walkers together changes nothing, `3.0e-17` | one link left unturned `2.1e-2` |
| G5 held three ways | the class equals the box on bits; relative places at momentum `K` equal the box, at most `2.9e-15` | momentum zero in its place, `5.2e-2` to `1.1` |
| G6 contact | the record's contact equals the rule at its own strength on each kind, two and three walkers | the other kind's strength, `4.0e-2` and more |
| G7 current | the charge at every place changes by what came less what went, `4.3e-16` | a hop of two places counted on one link, `3.6e-3` and more |
| G8 reach | every double outside six half-cells a beat on each axis is 0: 0 of 1,751,552 are not | a reach of five: 816,192 are not |
| G9 unfelt | with the second walker out of reach the first is what it is alone, `1.2e-16` | the second in reach, `3.6e-5` |
| G10 alike | exchanging two alike walkers before the beat or after it is one thing, `7.4e-18` | two marks made unlike, `6.8e-3` |
| G11 whole | the norm is kept and the reverse beat returns the start within its rounding terms, `1.9e-17`; a crew on relative places at a momentum too | one pass left out of the reverse beat, `7.8e-4`; the way out's angle on the way back, `1.36` |
| G12 refusals | each of the eight refusals of part 4 stops its call and leaves every byte; the host refuses before it makes its memory | each refusal taken out: in the model six of six caught; the count of laws and of lists, and a box of side 1, are the seventh and the eighth |
| G13 cost | three walkers on the class of side 8, four workers: a beat within 700 ms, the median of five processes; the model's is 475 ms | one worker, 1,934 ms |
| G14 words | the law of the words, for all 32 words and the three frames, is the table the gate forms from the bits; the frames two words meet in are `ReadCharge.frames_met`'s; the reads of two ups and a down, one of each colour, add up to a positron's in every frame, and those of an up and two downs to nothing (`one_of_each_colour`) | the frame after in the frame's place; `2/3` of the turn in every frame in an up quark's place |

Other misfits and what stops each: M-VACUOUS-SUCCESS, every test prints how many rows it read and G1 to G3 fail on fewer
than named; M-CONTROL-CANNOT-FAIL, every row above has its plant; M-LEGS-SHARE-A-FOOT, the second writing calls no
WebAssembly and shares no line with the host; M-BAR-FROM-THE-READ, each bar is formed before its comparison;
M-REGIME, every number carries its walkers, its side and its strength; M-REDISCOVERY-UNCREDITED, `PRIOR_ART.md`.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FM1, the demo's number on the class of side 24, two beats | the model's side 16 gives `7.5e-4` at the sixth frame, for its own start | with the meeting off, at most `1.1e-12` in size at the start and at every frame: four times the rounding of two beats, `2 × 1.31e-13` | the page shows the meeting's number beside the one without it |
| FM2, the same with opposite charges | the model's side 16 gives `7.4e-4` | printed beside FM1, no claim | none |

Read: FM1 `3.61e-4` at the sixth frame with the meeting on, and at most `4.0e-29` with it off, from `1.8e-28` at the start: the bar is
met. FM2 `3.47e-4`. The page's two bells start six half-cells either side of the middle and pass each other, so both numbers belong to
that start and are set beside no other (`docs/crew/make.mjs`). From the model's own start the host gives the model's six numbers back on
side 16, and `2.57e-4` at the sixth frame on side 24. The number is read as `2r - r^2`, with `r` the share left out by the nearest pair
of separate waves, so no large numbers are subtracted; the true one is under it by at most `r^2`.

**What is not claimed.** No speed, no mass and no force is read here. The demo's number is a tie between two walkers at
one strength on one box.

## 7. Tasks

1. The referee: the two operations and the tables' arithmetic, with its test file and the scripts' pins.
2. The host, from the model, with its refusals.
3. The gate and its planted faults.
4. Lean, done: the rule is the product, over the places, of the rule of the walkers on each place, and a hop in a field is
   the free hop and then a turn at the new place (`CrewTables.lean`). That ties part 4's tables to `markRule` and `markWalk`.
5. The digest in `GANTT.md` A14, and the operators A14 names, each as a restriction of the rule or at the table it
   stands at.
6. The demo's page.
7. The results, the register's statement, `CAMPAIGNS.md` and the CI block in one batch, on the research lead's word.
