# Brief 23: the third look is the clock

Build mode. Law 4 carries what a third water adds, and its step costs 1.42 of law 3's (`S5Z_RESULTS.md`). This brief
gives each part of the force its own clock, read from three looks on the kernel's own walk. It is built, and
`S5O_RESULTS.md` holds what it reads. A number "on trial" was
computed outside the tree by a program in C that holds the laws' own numbers, and the build reads none. This file is
edited in place as the build learns.

## 1. What it does

- **It reads the clock.** Three looks at the power of one part of the force, one step apart: the first, less twice the
  middle one, and the last. Half a step times that is what a step twice as long loses, and nothing else is lost
  (`Looks.lean`, `dropped`). No two looks tell it (`no_rule_of_two`).
- **It sets the clock.** The near pairs, the far pairs and the third water are the parts. Each takes the longest clock
  whose third look stays under a bar in `kT`. No clock is typed.
- **The step walks by them.** At one look a beat the far pairs push as many times over as the beat has steps. The
  steps between make the near pairs and the third water alone.
- **It reads the energy at one look.** The step's own reading sets a potential beside a kinetic energy one look older.
  A new reading takes both at the same look.
- **What it hands up.** Laws 0 to 4 at their own pace, and the joined law after them. The slab, the row and the sheet
  walk on it.
- **The demo.** `node look5o.mjs`: the third looks part by part, the clocks they pick, and what a picosecond costs
  before and after.
- **Not in it.** The clock of a coarse cell, which is the next brief's. The molecules of a frame: under a frame every
  clock is one.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| a step of 1,200 molecules under law 4; its pairs; its third water | 16.8 ms; 7.8; 4.2 | profile of `kernel_s5z.wasm` |
| third looks at a step of 5 fs under law 4: near, far, third water | 26.4, 0.50, 14.6 J/mol a molecule | trial |
| the same at 10 fs | 155, 3.49, 87.0 | trial |
| the same under the joined law at 5 fs, and at 10 | 9.3, 0.60, 2.3; 63, 4.35, 15.4 | trial |
| the noise of 26 walks over the parts' third looks in squares | 1.1 in the mean, 0.73 to 1.6 in 23 | trial |
| walks inside both bars of part 3 | 12 of 12 stand: slopes of −1.1 to +5.7 J/mol a molecule a ps | trial |
| walks outside | 11 of 14 heat, by 3.5 to 5,200 | trial |
| the kernel's own reading of the energy, 600 molecules, law 4 | noise 81.5; at one look 8.2 | `kernel_s5z.wasm` |

The trial holds 600 molecules at 300 K, and every number is J/mol a molecule for that many: a part's third look and
the walk's noise both fall as the root of the molecules' number, as `kT/√n` does, 101.8 there.

**Two looks fall short.** The slope of the power gives the noise at 2.5 fs within a tenth, and half of it where the
third water stands 10 fs between looks. That walk heats by 52 J/mol a molecule a picosecond.

**The arithmetic that sizes it.** A pair whose oxygens stand over 5.5 Å apart is five of the pass's six. A step
without them is 11.3 ms on the profile. Under law 4 a beat of 10 fs in three steps is 16.8 + 2 · 11.3 = 39.4 ms,
beside 67.2 for four steps of 2.5 fs: 0.59. Under the joined law two steps hold, 28.1 ms: 0.42.

## 3. Choices made here

1. **Pushes, not a held force.** A beat of pushes is walked back by turning the velocities (`beat_turns_back`). A
   force held from one look to the next is not. Pushes cancel pair by pair, so the momentum stays.
2. **The far pairs by the oxygens' distance**, the weight going from 1 to 0 between 4.5 and 5.5 Å. The steep parts of
   a pair lie inside. Two bohr nearer the far third look at 10 fs is 8.1, two farther 2.2 with twice the near pairs.
3. **A beat is 2.5 fs doubled**, so a frame of 20 fs holds whole beats.
4. **Two bars.** The parts' third looks in squares stay under a sixth of `kT/√n`, and those of the parts that beat
   under a sixteenth: a beat drives the near motion at one pitch and heats it before the noise shows.
5. **The masses stay.** A heavier hydrogen lengthens the step and is another walk.

## 4. Build, precisely

- **B1, the module.** `kernel_s5o.wasm`: S5z's fragments in their order, the forks `src_s5o/99_water5.wat` and
  `src_s5o/9s_sum5.wat` with the edits below, the looks `src_s5o/9v_look5.wat`, and `src_s5o/00_memory.wat`, 1,597
  pages. `$OW5` at 0x6330000 is the head, 256 bytes. `$OPUSH5` at 0x6340000 holds the forces of the three parts at the
  open look, a region of `$SITE_BYTES` a part. `$OTAB5` at 0x6390000 holds 4,096 looks of 64 bytes, eight f64: the
  powers of the near pairs, the far pairs and the third water (kJ/mol/ps), the kinetic energy (kJ/mol), the
  temperature (K), three words 0.0.

| `$OW5` | the word |
|---|---|
| i32 @0, @4 | `refusals`, `why` |
| i32 @8, @12, @16 | `m`, the steps a beat, 0 before a beat is set; `j`, the third water's looks a beat; `s`, the place in the beat |
| i32 @20, @24, @28 | `looks` closed in the table; `open`, 1 while a look waits for its second velocity; `split`, 1 while a pass reads the weights |
| f64 @32, @40, @48, @56 | `tau`, ps; the weights `wn`, `wf`, `w3` |
| f64 @64, @72, @80 | `pot`, the potential of the last common look; `level`; the law's own step, ps |
| i64 @88 | the step at which the open look was made |
| f64 @96, @104, @112 | of the last pick: `e`; the root of the parts' squares; the root of those of the parts that beat |

- **B2, the weights.** A pass with `split` = 1 reads three weights: `wn` of the near pairs and the walls, `wf` of the
  far pairs, `w3` of the third water. A pair at `R²` has `W = wf + (wn − wf)·s`, `s` 1 up to 4.5 Å, 0 from 5.5, and
  between them `1 − t³(10 − 15t + 6t²)`, `t = (R² − 4.5²)/(5.5² − 4.5²)`. Where the pair is booked its forces, the
  contact's among them, are multiplied by `W`, and `2·u·(wn − wf)·30t²(1 − t)²/(5.5² − 4.5²)` times the oxygens'
  separation goes onto `i`'s oxygen and off `j`'s, `u` the pair's energy. A pair with `W` = 0 is not made. The third
  water's weight is one factor where its slopes leave for `F5`; at 0 its pairs are not kept and its term does not run.
  With `wf` = 0 the scan reaches to 5.5 Å, or to the term's cut where that is longer and `w3` is not 0. The bound's
  sum takes the sizes as pushed. The potential is the whole's, unweighted, and is stored where no weight is 0; else it
  stands. With `split` = 0 the text is S5z's, branch by branch, and so are its bits. The order of every operation of
  B2 to B7 is the head of `look5.rs`.
- **B3, the beat.** `o_beat(tau, m, j) → i32`, on a live scene with no frame, sets the step `tau` (ps), `m` steps a
  beat and `j` looks of the third water a beat, `s` = 0, begins the table again, makes the pass at the present sites
  with every part on, and gives 0. A velocity stands half a step behind its site, so it is first brought to the look
  by half of the old pushes, and then taken back by half of the new; where neither step nor weights change it is not
  written. Each step then moves `s` on by one, from `m − 1` to 0, and its pass has `wn` = 1, `wf` = `m` at `s` = 0,
  else 0, and `w3` = `m/j` where `m/j` divides `s`, else 0. `split` stands for that pass alone, and with `m` = 1 for
  none, so every other caller of the pass has the whole. `$m_DT` takes `tau`, and `m_frame` as many steps as fill its
  20 fs. A scene laid and `m_boot` give the head its zeros from @8 on, and `$m_DT` the law's step; a frame set goes
  back to the law's step and one step a beat first, as `o_beat` does. A law is laid with no scene live. `o_beats(n)`
  walks `n` beats and gives 0. `o_beat` with the law's step, 1 and 1 is S5z's walk by bits. A half push has a part
  along the bonds that the next SHAKE takes out, so no look is taken at the first step after a change of clock.
  A pass with far pairs in a beat of two steps or more lists the pairs within its reach and 0.6 Å, in the upper
  313,344 bytes of `$XWORK5`. The steps between read the list while no oxygen has moved 0.3 Å, and scan after. The
  bits are the scan's.
- **B4, the energy of a look.** A step that leaves a common look holds its potential in `pot`, and at its end `level`
  is `pot` and `ekmean5`, the kinetic energy of the mean of the two velocities about that look. `o_level()` reads it.
  It stands under every law and with no beat set, when every look is common.
- **B5, the looks.** `o_look() → i32`, between steps with `m` at 0 or 1. It closes the open look: a part's power is
  the sum over the sites, ascending, x, y, z, of its force times the mean of `VB5` and `V5`; the look's kinetic energy
  is `ekmean5`. Then it opens the next: the three parts' forces at the present sites, three passes with one weight 1
  and the others 0, copied to `$OPUSH5`; then the whole pass, so that `F5` is what it was. It gives `looks`. Where the
  walk took no step or more than one since the open look, the table begins again and it gives 0. `o_third(p, k)` is
  the root of the mean over the table of the square of `(k·tau/2)·(P(q) − 2P(q + k) + P(q + 2k))`, a molecule in
  kJ/mol: part `p`'s third look at a step of `2k·tau`. `o_power(p, q)` reads the table. Either gives 0.0 out of range.
- **B6, the pick.** `o_pick() → i32` reads the table, `tau` = 1.25 fs, sets the beat as `o_beat` does and gives `m`.
  `e = kT/√n` at the table's mean temperature. A look at a step `T` between two of the table's, `2.5k` fs, is the
  shorter one's times the cube of the ratio, the most a wave's third look grows; under 2.5 fs it is the first one's
  times the ratio. The beat `B` is 2.5 fs, doubled while the far pairs' look at the doubled beat is under `e/16` and
  the beat under 20 fs. The steps are the fewest, `m` from 1 to 8, with `B/m` from 0.5 to 10 fs, for which the near
  pairs' and the third water's looks at `B/m` and the far pairs' at `B` are in squares under `e/6`. Where no `m`
  stands the beat is halved. The third water's looks are the fewest `j` that divide `m`, for which its look at `B/j`
  and the other two are under `e/6`, and, where `j` is under `m`, its look and the far pairs' under `e/16`.
- **B7, what is refused**, in this order, with −1 and the code `o_why()` gives: 1 no live scene; 2 a frame stands; 3
  `m` over 1, for the looks and the pick; 4 `m` outside 1 to 8, `j` no divisor of it, `tau` outside 0.5 to 10 fs, or a
  beat that does not divide 20 fs within 2^-40 of it; 5 the table is full, or for the pick holds under 400 looks or a
  step that is not 1.25 fs; 6 no choice stands under the bars, and no beat is set. `o_beats` reads the first two.
  `o_refusals()` counts them, and no boot clears the count.
- **B8, the referee** is `water5/look5.rs` on `sum5.rs`, the scripts and records in `water5o.rs`, the same operations
  in the same order. `one`: S5z's `box` as it stands. `beat`: 120 waters under laws 0, 3 and 4 at 10 fs in 3 steps and
  3 looks, in 4 and 2, in 2 and 2, 0.2 ps each. `look`: 64 looks, each third, and the pick on a table of 400 laid by
  the script. `refuse`: every code. A record is S5z's with the step, the beat, the three weights, the level, the looks
  and the refusals.
- **B9, the host**, `look5o.mjs [--law k] [--kelvin n] [--count n] [--ps n]`: warms a scene, takes 1,600 looks at
  1.25 fs, prints the table and the pick, walks 4 ps at it, prints the noise and the slope of `o_level`, and times a
  picosecond before and after. The noise is what stands off a running mean of 0.1 ps. `--bath` and `--forks` read FO4,
  and `--heat` reads where a step puts the heat, and so the walk's own temperature under a bath. `looks5o.json` keeps a
  line a law: the regime, the looks, the pick. No kernel reads it. `step_time5o.mjs` reads FO1.

## 5. Done when

| test | green iff |
|---|---|
| O0 the referee | the parts add to the whole within 1e-9 kJ/mol; a part's force is its energy's slope |
| O1 bits | the module equals its pins at every record; S5z's gate is on it what it is on its own module, but for its export list |
| O2 one is one | under `o_beat(0.0025, 1, 1)` the pins of `kernel_s5z.wasm` for `box` come back byte for byte |
| O3 what is dropped | on 400 looks the gate's own sums over the powers are `o_third`'s, and the pick is its own pick |
| O4 it walks back | 40 beats, each velocity turned to `−(V5 + F5·a·tau)`, `a` the unit of force over the site's mass, 40 beats: each site within 1e-6 Å of where it stood |
| O5 it stands level | 600 molecules of law 4, 4 ps at the pick: slope under 8 J/mol a molecule a ps, noise 0.5 to 2 of the third looks in squares |
| O6 the energy's look | at clocks of one the noise of `o_level` is under a fifth of `m_energy`'s |
| O7 the rest | the refusals as B7 says; no imports; memory's minimum its maximum; part 6's bar of time |

**Planted faults**, one edit each: the far pushed once a beat; the far pushed at every step; the weight's slope left
out; `s` for `1 − s`; the contact left at weight 1; the third water at weight 1 between its looks; the middle look
taken once; the last look left out; the two bars changed about; the whole pass not made again after a look; the
potential of the next look; the count of a beat not begun again; a clock kept through a new scene; the list read past
an oxygen's 0.3 Å; one page more.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FO1 a picosecond of 1,200 molecules under law 4 at its pick, over the same at 2.5 fs | 0.55 to 0.62 | 0.70 | a step between looks takes its pairs from a list the look wrote |
| FO2 the pick of law 4 at 300 K | 10 fs in 3 steps, 3 looks | it stands level | the whole's bar goes to an eighth |
| FO3 the pick of law 3, and FO1 for it | 10 fs in 2 steps; 0.38 to 0.45 | it stands level | as FO2 |
| FO4 the liquid's energy at the pick less at clocks of one, 600 molecules, 300 K | under 0.1 kJ/mol | 0.25, a tenth of `kT` | as FO2 |

The readings are in `S5O_RESULTS.md`: FO1 to FO3 stand, and the walks of FO4 do not settle it.

**What is not claimed.** A third look says what a longer step loses, not where a walk begins to heat: the two bars are
read on walks of laws 3 and 4 and of the joined law. TIP3P, law 0, heats at its pick by more than O5's bar
(`S5O_RESULTS.md`). Nothing of real water changes.

## 7. Tasks

1. The referee and its pins. 2. The text. 3. The gate, its faults, the host. 4. FO1 to FO4, the results, the
statements. 5. The joined law takes the clocks in.
