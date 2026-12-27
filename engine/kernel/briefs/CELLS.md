# Brief 24: the sound keeps its tick, the rest beats

Build mode. The cube ticks with its sound: at 27 composites a side a second of water takes the host 0.67 s (still) to
2.0 s (ice VII; `S5F_RESULTS.md`). This brief gives the parts of a tick two clocks, reads the slow one from three
looks at the cube, and lays a direction once where three neighbours tell nothing. A number "on trial" was computed
outside the tree, on S5f's own text called pass by pass, with the sound's walk in C. The build reads none. This file
is edited in place as the build learns.

## 1. What it does

- **It walks the sound alone.** The third look finds one thing with a fast clock in the cube: pressure's push. Between
  two readings of the sheet, `m` ticks of speed and pressure are walked in doubles, off the ledger.
- **It moves the water once a beat.** S5f's own passes run once, with a tick `m` times as long and the walk's mean
  speed and pressure. Each amount is one whole number, as before, so the five ledgers close to the unit.
- **It reads the clock.** Three beats' ends of temperature and density, and the pressure that the walk did not
  foresee, say what a longer beat loses. The next beat is the longest that keeps it under the reader's bar.
- **It ends a beat at a crossing.** A surface that rises or falls fills one composite and opens the next, and what a
  beat holds still turns there. The kernel foresees it from the masses. The beat ends before it, single ticks walk
  it, and the next beat is as long as the looks allow.
- **The acuity is handed.** `f_acuity` lays the reader's three bars: kelvins, a share of the density, a share of the
  pressure's span. Where a reader asks for less, the cube rests longer.
- **It lays a direction once.** Where every composite is its neighbour's equal along x or y, the look across space is
  nought. The box then holds one composite that way, to the bit, until a call breaks the likeness.
- **What it hands up.** Five of the flow's nine scripts at 27 a side far under the water's own time;
  `node cells5h.mjs freeze`. `S5H_RESULTS.md` holds what was read.
- **Not in it.** Blocks of 27 held as one composite; beats that differ from place to place; the page.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| three looks give the loss of a doubled step, two do not, and it goes part by part | exact | `Looks.lean`: `dropped`, `no_rule_of_two`, `by_parts` |
| transport, energy, conduction and the push's work under 1e-4 of the density and 0.01 K at 9 ticks | 100% of composites: still, wave, freezing, one atmosphere | looks of the scenes, 27 a side |
| the upright push under 1 mm/s at 9 ticks | 100% in the wave, 14 to 23% freezing and boiling, 8% as the pressure falls | the same |
| a tick of all passes | 229 to 286 ns a composite: the read 33%, the transport 23%, the push 23% | profile, 27 a side |
| the sound's walk, two lanes | 5.0 to 5.4 ns a composite a tick, and 20 to set up | trial, 27 a side, half full |
| the five ledgers after the beats | 0 at the end of every run, beaten at 1 to 8 | trial |
| blocks of 27 quiet in space and time | 324 of 324 in still water and the wave; 0 of 324 freezing, boiling, or once the pressure falls. Planes of 9 x 9 x 1 equal by bits: all but the wave's, equal along y | looks of the scenes |
| one column laid for 225, one row for 15 | no bit parts in five arrays over 393 to 622 ticks; 9 accounts equal times the count; processor time 1/150, 1/16 | trial, 15 a side |

**The beat against the flow**, on trial, unfolded, at B6's pick: how far it ends from S5f at its own tick, over the
wet composites, root mean square and most. "Half" is S5f at half its tick. The trial's loops are JavaScript.

| scene, side, from, for | ticks a beat | K | kg/m³ | half: K, kg/m³ | host's s a s: S5f, beats |
|---|---|---|---|---|---|
| wave, 27, 5.4 s, 2 s | 6.9 | 5e-5, 3e-4 | 0.011, 0.14 | 1e-5, 0.004 | 0.56, 0.15 |
| freezing, 27, 10.2 s, 1.5 s | 5.9 | 0.041, 0.11 | 0.17, 0.54 | 0.004, 0.012 | 1.05, 0.30 |
| boiling, 27, 10.4 s, 2 s | 6.0 | 0.082, 0.19 | 0.36, 0.94 | 0.016, 0.019 | 0.64, 0.17 |
| one atmosphere, 27, 7.6 s, 2 s | 6.3 | 0.005, 0.013 | 0.24, 0.87 | 0.065, 11.5 | 0.63, 0.16 |
| the kernel's own water flashing, 27, 8.1 s, 2 s | 1.0 | 0.20, 2.1 | 2.0, 32 | 6.9, 32 | 0.55, 0.69 |
| wave, 15, 20.8 s, 20 s | 7.8 | 6e-5, 2e-4 | 0.59, 2.5 | 2e-5, 0.011 | 0.059, 0.012 |
| freezing, 15, 60.5 s, 20 s | 7.8 | 0.021, 0.036 | 0.10, 0.22 | 0.002, 0.019 | 0.102, 0.022 |
| boiling with steam on the floor, 15, 61 s, 20 s | 2.3 | 0.24, 0.57 | 3.0, 9.2 | 0.12, 0.22 | 0.068, 0.048 |

**A surface that crosses layers.** A pool at rest is tilted by 10 degrees, 15 a side, all walls held, and sloshes for
30 s. Beats by the three looks alone part from S5f by 10 to 30 kg/m³ root mean square from 10 s on. The beats that
part are few, and each holds a crossing of one of two kinds. A composite that shares its room fills inside the beat:
it overfills, and its new pressure pushes for the whole beat. Or a full composite loses its cover inside the beat: its
pressure falls to the medium's, and the walk goes on without the air that enters. A composite that empties has a full
one or a wall under it, and needs no bound of its own: the full one's opening is the bound.

**The slosh spreads by itself.** S5f with its ticks a thousandth shorter ends 0.7, 4.2, 0.7, 3.1 and 0.7 kg/m³ from
S5f after 30 s, at tilts of 9.6 to 10.4 degrees in steps of 0.2. The pick with its crossing ends 0.7, 1.1, 4.1, 2.2
and 1.1 from it. The means are 1.9 and 1.8. The places where a run is cut move its end as much: at 10 degrees the
gate's five stops end the pick at 1.8, and six equal ones at 4.1.

The first freezing ends with 0.2721 of the water as ice, S5f's 0.2724. Held at 8, the last scene parts by 3.1 K.

**The arithmetic that sizes it.** A beat costs the passes once, 229 to 286 ns a composite, 20 to set up, 10 counted
for the work and the looks; each tick 5.2 for the walk and 2.5 to 7 for the slip. That is 40 to 51 ns a tick at `m` =
8, 5.6 times under S5f, and 72 to 91 at 4. Folded both ways 27 composites stand for 19,683, and 729 in the wave.

## 3. Choices made here

1. **The clock goes by part, not by place.** At `m` = 8 the passes that wait are 33 ns of 41, and one beat for the box
   needs no register between places. One loud place holds it back: flashing water, ice VII and the one fluid's start
   gain nothing.
2. **The walk is a forecast** of two means; its error goes to the next read and never into a ledger. The pressure's
   work goes with the water, before that read, at the speed that moved the mass.
3. **The slow pressure is foreseen**, at the rate the last beat showed. At `m` = 4 what is left falls from 823 to 13
   kPa in the freezing layer and from 4,044 to 128 on the boiling floor. That rest is the pressure's third look.
4. **The slip of phases keeps the sound's tick.** Slipped once a beat of 2, boiling parts by 1.18 K and 8.3 kg/m³ in
   20 s; slipped at each tick, by 0.19 and 1.2. Its caps are a call's, and no third look showed the loss.
5. **The bars are the reader's acuity**: 0.3 K, a thousandth of the density and 3% of the pressure's span until a call
   hands others. With the first and last at a third, boiling with steam ends within 0.10 K and beats at 1.3, not 2.3.
6. **Eight ticks at most**, and one tick at a time for six ticks after a composite turns full or opens. The sound goes
   through a composite and back in some 4.5 ticks, and the composite can turn again on its return. Conduction
   gives a pair at most an eighth of what evens it a tick; 8 can give all.
7. **No blocks of 27.** They are quiet where the beat and the fold gain most already, and never where a scene is slow.
8. **The fold asks for equal bits**, so nothing adds up. **S5f's calls keep theirs**: the beats are a new call.
9. **It stands on S5v's module**, whose flow is handed its water's six numbers. One module then runs published water
   and the kernel's own, under any law.
10. **The crossing counts every composite**, not only those with a full one under them: part 2's scenes keep their
    ticks a beat, and boiling with steam at 15 a side gives up 2 in a hundred. **The bound stands on the last beat's
    gain a second**, not a tick, for a beat that a span cuts has shorter ticks. **The length is handed over**: a beat
    after a crossing does not grow from 1 again.

## 4. Build, precisely

- **B1, the module.** `kernel_s5h.wasm`, by `build_s5h.sh [out] [dir] [--law DIR]`: S5v's fragments as `build_s5v.sh`
  stages them, the fork `src_s5h/9f_flow5.wat` of S5v's flow, and the beat, `src_s5h/9h_beat5.wat`. The beat's 61
  pages stand past the book's, and the build writes their address in the one global `$BW5`, as it writes the book's.
  The kept arrays, 8 bytes an entry, stand 0x28000 apart. The walk's scratch stands by rows: row `j` of layer `k` has
  3,808 bytes at 3,808·(27·`k` + `j`), its arrays of 28 entries one after another, so that the arrays of a pass share
  no set of the cache. Its names below are the referee's.

| from `$BW5` | what |
|---|---|
| 0x0, kept, 7 | `C2`, `SL`, `MISS`, `T0`, `T1`, `D0`, `D1` |
| 0x118000, scratch, 17 | the speeds `SU`, `SV`, `SW`; their sums `AU`, `AV`, `AW`; `RX`, `RY`, `RZ`; `RP`, `RQ` the pressure without and with the squeeze; `SP` its sum; `CS`; `MR`, `MU`, `MD` the masses that go level, up and down; `PD` |
| 0x3C0000, the head, i32 @0 to @24 | `mnext`, 1 after a box is laid; `seen`, beats since the looks began, at most 2; `who`, 0 none, 1 temperature, 2 density, 3 pressure; `fold`, bit 0 x, bit 1 y; `ask`, 1 where a fold is to be tried; `fnx`, `fny`, the sides as laid |
| the head, i64 @32, @40; f64 @48, @56, @64 | `beats`; `sticks`, the sound's ticks; `Dp`, the last beat, s; `look`, the greatest look over its bar; `cour`, the most of a composite crossed in a tick |
| the head, f64 @72, @80, @88 | `aT`, `aR`, `aP`, the reader's acuity; 0.0 before one stands |
| the head, i32 @28, @96 | `free`, the length the looks allowed where a crossing cut it, else 0; `single`, the single ticks still to walk |
| the head, @512, @1040, @1120 | `held`: 33 accounts, five bases and five counts, as they stood when the box was folded |

- **B2, the fork of the flow.** Four edits. `f_begin` clears the beat's pages with the flow's, but for the acuity,
  sets `mnext`, `ask` = 1, and lays 0.3, 1e-3 and 0.03 where no acuity stands. The read stores `c2`, as it uses it, in
  `C2`. The eighth in a pair's and a touch's cap is the global `$fCap`, 0.125 outside a beat. The calls of B7 open or
  read a folded box as it says. A tick of `f_tick`, `f_ticks` or `f_settle` sets `seen`, `free`, `single` and `SL` to
  0; so does `f_pool`, which opens the box and sets `mnext` = 1. While no beat is made the text gives S5v's bits.
- **The order of every rounding** in B3 to B8 stands at the head of the referee, `water5/beat5.rs`.
- **B3 to B6, a beat** of `m` ticks: `dt = f_dt()`, `left = tmax − time`. Where `left < 2·m·dt`, `dt = left/m` if
  `left ≤ m·dt`, and `time` ends at `tmax` itself; else `dt = left/(2·m)`. So no sliver of a beat ends a span, by
  which the next would divide its rate. `D = m·dt`. The walk takes the layers up to one over the highest with water,
  two lanes at a time and a last one alone; each lane makes the operations of one, so the referee walks one at a time
  and has the same bits. In this order:

| step | what it does |
|---|---|
| 1, B3 set up | `f_rest`; `vel`; `tx = dt/dx`, `ty = dt/dy`, `tz = dt/dz`. Every composite: `MR = M·R40`; `RP = PT` where full, else `PL`; `PD = 0` where full, else `pamb − PL`; `C2 ← 0` unless full and over 0; `CS = 0.3·sqrt(C2)`; `MU = MR` where full, else 0; `MD = MR` where full, `1/VS` where shared, else 0; `src = SL·Dp/m`, 0 where `C2` is 0. Every inner face: `SU = UX`; `AU = 0`; `RX = tx/mf`, `mf` the mass that B4 of `FLOW.md` gives the face, 0 where that is at most `MMIN`; so y and z |
| `m` times, a row at a time: the pressures | `in` is what enters less what leaves by the six faces, speed times `tx`, `ty` or `tz` times the mass of the side it comes from: `MR` level, `MU` going up, `MD` coming down. `RP += C2·in + src`. `d = (u_l − u_r) + (v_f − v_b)·dx/dy + (w_lo − w_up)·dx/dz`. `RQ = RP`, and where `C2 > 0` and `d > 0`, `RQ += MR·d·(2·d + CS)`. `SP += RQ` |
| then the row's lower faces | the sum takes the speed; then, where its `RX`, `RY` or `RZ` is over 0, the speed takes `RX·(RQ[b] − RQ[a]) + dt·gx`; y with `gy`; z `RZ·((RQ + PD)[b] − (RQ + PD)[a]) − dt·g` |
| the end | `UX`, `UY`, `UZ` ← the sums over `m`; `cour` the greatest of these times its `tx`, `ty` or `tz`; `SP ← SP/m` where full, else 0; `carry(D)` |
| 2, B4 the work | for every inner face, x, y, z of each composite in order, with `w` = speed · `D/dx` (`D/dy`, `D/dz`) · `WVX` (that way's) not 0 and `M[b] + M[a]` over 0: `h = M[b]/(M[b] + M[a])`; `X = N(((1 − h)·SP[b] + h·SP[a])·w·S18)`; `E[b] −= X`; `E[a] += X` |
| 3 | `vel`; `read` |
| 4, B5 the pressure | `Q ← 0`. Where a composite was full and is full: `miss = PT − RP`; `P`, `PL ← SP + ((m + 1)/(2·m))·miss`; `SL += miss/Dp`; `MISS ← miss`. Elsewhere `SL`, `MISS ← 0`. In a first beat `Dp` counts `D` and `MISS` is 0 |
| 5 | `kick(D)`; `exch(dt)`, `m` times; `cond(D)` where `heat > 0`, with `$fCap` = 0.125·`m`; `guard`; `time += D`; `ticks`, `beats += 1`; `sticks += m` |
| 6, B6 the crossing | `turned`: a composite was full before the read or is after it, not both. `cross`, s, is the least over the composites with water, once `seen` is 1, by what each gained a second, `g = (M − D1)·R40/D`. One that shares its room and gains: `(1 − M·R40·VS)/(g·VS)`, less the next tick, `f_dt()`. A full one with no full one over it: half of `(PT − pamb)/(−g·C2)` where it loses, 0 where `PT` is at most `pamb`; and where the one over it, `a`, holds `PHI` of 0.02 or more, no less than `(PHI[a] − 0.02)/(−g[a]·VS[a])`, the time in which it bares the lower one. No bound where the divisor is not over 0 |
| 7, the looks | for every composite with water, `r = D/Dp`: `a = abs((T − T1) − (T1 − T0)·r)/aT`; `b = abs((M − D1) − (D1 − D0)·r)·R40·VS/aR`, the differences of `M` whole; `e = abs(MISS)/(aP·(pmax − pamb))`, 0 where that span is not over 0; `a`, `b` are 0 until `seen` is 2. `look` is the greatest, `who` its kind. `T0 ← T1 ← T`; `D0 ← D1 ← M`; `Dp ← D` |
| 8, the next beat | `n` is the least of 8, `max(free, m) + 1`, `floor(m·sqrt(1/look))` and `floor(0.4/cour)`, and at least 1; a `look` or `cour` of 0 sets no bound. A look on a curve grows as the square of the step (`on_a_curve`). `single` is 6 where `turned`, else it loses `m`, down to 0. `mnext` is 1 while `single` is over 0, else the least of `n` and `floor(cross/f_dt())`, and at least 1. `free` is `n` where `mnext` is less, else 0 |

- **B7, the fold, and B8, the calls.** A refusal gives −2. `f_acc`, `f_book` and `f_count` read `held` too while
  folded; `f_digest` opens first. `f_face`, `f_push`, `f_pool`, `f_settle` and an opening by a call set `ask` = 1.

| call | what it does |
|---|---|
| `f_fold() → i32` | tries y, then x, and gives `fold`. A direction folds where it holds over one composite, both its walls are free, its push is 0, no face across it holds momentum or speed, and every kept array of `FLOW.md` B12 and of B1 is, place by place, its lower neighbour's to the bit. The first slice is packed to the front of each array, the side becomes 1, `NC` and `SZ` follow. Accounts, bases and the four counts after `ticks` go to `held`; accounts and counts start from 0, bases from the slice's own sums; `ticks` runs on. The flow's scratch is cleared. It sets `ask` = 0 |
| `f_open() → i32` | writes the slice back over the box and adds the slice's own to `held`, times the slices folded; the two walls across a folded direction, `pw` and `face`, do not count that direction. It gives 0. `f_push` along a folded direction and `f_face` holding a wall across one call it first |
| `f_beats(n, m i32; tmax f64) → i32` | tries a fold where `ask` = 1 and sets it 0; then up to `n` beats while `time < tmax`, of `mnext` ticks where `m` = 0, else of `m`; gives the beats made. Code 4 with no box laid; 3 for `n` under 0 or `m` outside 0 to 8; 2 for a `tmax` that is a NaN |
| `f_acuity(dT, dR, dP f64) → i32` | lays the reader's acuity, which stands through `f_begin`, and sets `seen`, `free`, `single` = 0 and `mnext` = 1. Code 6 unless each is over 0 and under 1e6, each test written so that a NaN fails it; a refused call leaves the three |
| `f_next() → f64`; `f_cell(i) → f64` | the time `mnext·f_dt()`, by which a host sizes its step of the medium; `mnext`, `look`, `who`, `fold`, `beats`, `sticks`, `cour`, `aT`, `aR`, `aP` by `i` from 0, and 0 out of range |
| `f_at(i, j, k) → i32` | the place in the arrays of a composite of the box as laid; −1 out of range |

- **B9, the referee** is `water5/beat5.rs` on `flow.rs`, scripts in `water5h.rs`, S5f's six numbers handed first:
  S5f's `rest5`, `slosh5`, `freeze5`, `boil5`, `triple5`, `ice7_5`, `vent5`, `walls5`, `odd`, 200 beats each at 1, 3,
  8 and the pick, but no 8 where the box leaves the sheet at it (`ice7_5`, `walls5`, `odd`); `span`: `freeze5` to a
  list of times; `fold`: `freeze5` folded, then opened by a held wall; `slab`: `slosh5` folded along y, then opened by
  a push; `tilt`: a pool at rest, 7 a side, pulled 10 degrees off the upright, 300 beats at the pick; `refuse`: every
  code. A record is S5f's, the kept arrays and the head (`PINS5H_SHAPE.md`). The pins carry the calls, so the gate
  repeats them from the pins.
- **B10, the host**, `cells5h.mjs scene [--side n] [--to s]`, whose scenes `tilt` and `tiltfloor` are part 2's tilted
  pool with every wall held and with the floor alone, runs S5f's script and the beats' in turns, moves the
  medium by its factor to the power of the next beat's ticks, and prints part 2's table.

**The pair of kernels.** The walk hands a block up by the same rule: the means of its temperature, density and
pressure over three equal spans and three blocks side by side, each third look under B6's bars. By `kT` and water's
stiffness 1,200 molecules at 300 K swing by 0.7% in density and 5 K, so that takes 310 and 1,700 looks that have
forgotten one another: the bar says how long a block walks. The fold says how many: a pool freezing at 27 a side has
14 wet composites that differ, not 10,206. The look says where: a cell over its bar asks for a walk.

## 5. Done when

| test | green iff |
|---|---|
| H0 the referee | the ledgers are 0 after every beat; with the slow pressure and the squeeze at 0 the walk's sum of `RP/C2` keeps still in a full closed box within 1e-9 |
| H1 bits | the module equals its pins at every record; the files are the bytes `pins5h.sha256` lists; S5v's gate is green on it but for its export list and its pages |
| H2 the ledgers | the gate sums the five from memory: 0 after every beat, folded and opened |
| H3 one is one | 500 beats of `m` = 1 from `wave9` and `freeze9`: every composite within 0.05 K and 0.5 kg/m³ of S5f |
| H4 the beat is the flow's | FH2; the wave's period at 15 a side within 0.5% of S5f's 45.470 s; `freeze9` all ice at 120 s; the tilted pool from its rest, 15 a side to 30 s and 27 a side to 8 s, within 0.05 K at each of five and four places, and within 2 kg/m³ at the end and 3.5 on the way, root mean square |
| H5 the clock | the gate's own looks and its own crossing give `mnext`, `free` and `single` at 600 beats, 200 of them of the tilted pool; a floor turned to 640 K brings it to 2 or less within 4 beats; with a hundredth of the acuity every beat from the fifth is 1 over a boiling floor, and at most 2 in a freezing pool |
| H6 the fold | `freeze9`, `boil9`, `wave9`: folded, beaten and opened, every kept array and account is the unfolded run's by bits |
| H7 the rest | refusals as B8 says; no imports; memory's minimum its maximum; FH1's bar |

**Planted faults**, one edit each: the walk's last speed for its mean; its last pressure for its mean; no squeeze; the
push before the pressure; the donor downwind; no `src`; `src` by `D` for `Dp`; `miss` at weight 1; the work after the
read; `Q` kept; the slip once a beat; the cap an eighth at every `m`; the middle look taken once; unequal beats not
weighed; `mnext` never falling; the crossing not foreseen; an opening not foreseen; the handed length ignored; the
handed length never cleared; an acuity left at its first; a fold with a wall held; a fold one bit apart; a page more.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FH1 the host's seconds a second of the water, nine scripts at 27 a side to 150 s by `step_time5f.mjs`'s rules | still, freezing, boiling, the thaw under 0.02; waves under 0.04; ice VI, ice VII 0.3 to 0.6; the triple point, the one fluid 0.4 to 0.9 | 1.0 in every window of 10 s | the read holds the sheet's slopes where a composite's looks are under a tenth of the bars |
| FH2 the pick against S5f, part 2's scenes of real water, unfolded, root mean square | as part 2's table, within a half | 0.3 K; 1 kg/m³, and 4 in the last | the bar that `who` names is halved |
| FH3 a composite's tick at `m` = 8, half full, 27 a side | 40 to 51 ns | 60 ns | the slip visits only composites with two phases or a lighter one below |
| FH4 ticks a beat, unfolded: wave, freezing, boiling at 10 s | 7 to 8, 5 to 7, 5 to 7 | 4 | `mnext` grows by doubling |

**What is not claimed.** The phase of a ringing sound. A gain in water that flashes: a beat of one costs 30 to 40 ns
over S5f's tick. The bars were set on part 2's runs. Nothing of real water changes.

**What the runs answered** (`S5H_RESULTS.md`). FH2, FH3 and FH4 stand. FH1 stands in five scripts of nine and is
missed in ice VI, the triple point, ice VII and the one fluid, whose six walls are held, so that they do not fold, and
whose beats are 1.2 to 1.7 ticks. Its remedy was built once and is not in the module. With slopes held over a tenth of
the bars, 2 to 3% of the full composites of ice VII and the one fluid are read by them: their states move past a tenth
of a bar in one beat, though their third looks are small. Held over the whole bars it saves 5 to 7% in three scripts
and turns none green, and ice VII leaves the sheet and opens the ledger of energy. The cost there is the length of the
beat, which one loud place sets, and not the read.

**A beat held longer than the pick** by a caller's `m` has no guard. Ice VII at 5 a side held at 8 leaves the sheet, a
store passes 2^63 and the ledger of energy wraps. No beat by the pick did so in any script.

## 7. Tasks

Task 1: the referee and its pins. 2: the walk, the work, the beat, the looks. 3: the fold. 4: the gate and its faults.
5: the host, FH1 to FH4, the results, the statements. 6: the joined law's cube on `f_beats`; the page's, on the
research lead's word.
