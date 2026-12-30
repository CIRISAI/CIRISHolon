# Brief 45: a clock for each cell

Build mode. S5h gives the whole box one beat of 1 to 8 ticks (`CELLS.md`). One loud place holds that beat back: ice
VI, ice VII, the triple point and the one fluid walk 1.2 to 1.7 ticks a beat and miss their bar of speed
(`S5H_RESULTS.md`, FH1). The research lead's yes of 2026-12-28 opens this brief: a separate clock for each cell, as
the next kernel tier. The accuracy stays the one the box keeps today. A number "on trial" was computed outside the
tree. This file is edited in place as the build learns.

## 1. What it does

- **It gives each composite its own clock.** A quiet composite moves its water every 8 ticks, a loud one every tick.
- **It keeps one sound.** Pressure's push is walked at every tick over the whole box, as S5h walks it.
- **It keeps whole numbers.** What crosses a face is one whole number, taken from one store and put in the other at
  the tick it crosses. Mass and energy close at every tick, and momentum at every round's end.
- **It keeps S5h's looks and bars.** A composite's three looks are read at the ends of its own beats, under the
  reader's acuity as it stands.
- **It holds S5h inside it.** With every clock forced to one length it gives S5h's bits.
- **Not in it.** A clock for the sound; blocks of 27 held as one; the page's change to it, which is another word.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| three looks give the loss of a doubled step, part by part | exact | `Looks.lean`: `dropped`, `by_parts` |
| the box's one beat, against S5f's own ticks | within 0.24 K and 3.0 kg/m³ in eight scenes | `CELLS.md`, part 2 |
| a tick's passes; the sound's walk, a composite | 229 to 286 ns; 5.0 to 5.4 ns | the same |
| the passes' work over S5h's, had each composite its own clock, neighbours at most twice apart, faces counted | 2.1 and 3.9 times less in ice VII (3 to 5 s, 20 to 22 s); 2.3 and 1.9 in the one fluid; 2.1 at the triple point and 2.9 in ice VI (70 to 72 s) | trial, 15 a side, from S5h's own looks: an upper limit |
| the same in the first 20 s of ice VI and the triple point | no gain | trial |
| composites due at a tick; faces due | 20 to 46%; 21 to 52% | trial |

**The arithmetic that sizes it.** At a beat of 1 the passes are 230 to 290 ns a composite and the walk 5. With a third
of the composites due the passes fall to 80 to 100, and picking the due ones costs a mask of 27 bits a row. So the
four red scripts can gain two to three times, and S5h's green ones little: they beat at 6 to 8 already.

## 3. Choices made here

1. **Clocks are 1, 2, 4 and 8 ticks**, so that any two clocks meet at the longer one's end. A round is the longest
   clock in the box.
2. **Neighbours' clocks differ by 2 at most.** An empty composite takes no longer clock than its neighbours.
3. **A face beats with the faster of its two composites.** The slower one keeps the sum of what crossed.
4. **The mean over a composite's whole beat moves its water**, never the value at the beat's end. S5h's planted faults
   show what a last value costs.
5. **The pressure a slow composite lends to a fast face is its half beat's.** The first half's push is a whole number,
   and the second half's is the whole beat's less the first's, so nothing is counted twice.
6. **A round is judged at its end.** Clocks change there alone. A crossing foreseen within 8 ticks, and the six ticks
   after one, hold the composite and its six neighbours at 1.
7. **No bar moves.** Drift past 0.3 K or 1 kg/m³ against S5f's own ticks ends the tier, whatever it saves.

## 4. Build, precisely

**B1. Clocks.** `n_c` is a composite's clock, fixed within a round of `R = max n_c` ticks. `c` is due at tick `t`
where `n_c` divides `t`. A face's beat is `n_f = min(n_a, n_b)`, a wall's its composite's.

**B2. A due tick.** The walk runs to the next tick at which anything is due, S5h's text unchanged. Then S5h's passes
run in S5h's order over the due faces and composites alone, every flux of a face not due being 0:

| step | over | what changes from S5h |
|---|---|---|
| means | due faces | `UX = AU/n_f`, so y and z; `carry` at `D_f = n_f·dt` |
| the work | due faces | the mean pressure of B3 |
| `vel`, `read` | due composites | `ST0` copied each time; `c2max`, `sig`, `pmax` the greatest over the round |
| the pressure | due composites | the weight `(n_c + 1)/(2·n_c)` and `Dp` the composite's own last beat |
| `kick` | due faces | at `D_f` |
| `exch` | due pairs | in as many sweeps as the pair's beat has ticks |
| `cond` | due faces | at `D_f`, its cap `0.125·n_f` |
| `guard`, the looks, set up | due composites | at `D_c = n_c·dt` |

`f_rest` runs once a round. `M`, `E`, `PX`, `PY` and `PZ` are current at every tick.

**B3. An uneven face**, between a composite of clock `n` and one of `n/2`. At the slow one's half beat its pressure's
sum is kept, `SPH = SP`. The half's impulse is `H = N(((n/2)·dt/dx)·PH·S30)`, with `PH = SPH/(n/2)` where it is full,
else `PL`: three whole numbers a composite. At its own end the uneven face takes the whole impulse less `H`; an even
face and a wall's account take the whole. The work's mean pressure is `SP/n` on an even face, `SPH/(n/2)` in the first
half and `(SP − SPH)/(n/2)` in the second.

**B4. The looks**, at a composite's own beat's end, with `r = D_c/Dp[c]`, as S5h's step 7. `LK[c]` is the greatest
over the round. The pressure's span is the round's own at its end, and before it the greater of the last round's and
so far. The Courant number is a composite's, from its six faces.

**B5. The next clocks**, at the round's end: the longest `n` of 1, 2, 4, 8 with `n ≤ 2·n_c`, `LK·(n/n_c)² ≤ 1`,
`n·cour_c ≤ 0.4` and choice 6; then choice 2, repeated until nothing changes. `seen` is one count for the box, a round
at a time. All start at 1. `tmax` cuts the ticks as S5h's does, with `R` for `m`. The fold's test takes the new kept
arrays.

**B6. The call.** `f_rounds(n, m, tmax)`: up to `n` rounds. `m` of 1, 2, 4 or 8 forces every clock and gives
`f_beats`' bits in every store; 0 is the pick. The refusals are `f_beats`'.

**B7. The referee** is a fork of `water5/beat5.rs`. It answers part 5's R1 to R4 before any kernel text is typed.

**B8. The module** is `kernel_s6.wasm`: S5h's fragments, and one of its own. Rows are masked, 27 bits each, a mask for
each class of tick: a face along x is `c | c << 1`, along y `row | the row before`, along z `row | the row below`.

## 5. Done when

| test | green iff |
|---|---|
| R1 the anchor | with every clock forced to 1, 2, 4 and 8 the referee's rounds give `beat5.rs`' bits in S5h's scripts |
| R2 the ledgers | mass and energy sum to 0 at every tick, momentum at every round's end, whole numbers |
| R3 the accuracy | the scenes of real water in `CELLS.md` part 2 within 0.3 K and 1 kg/m³ of S5f's own ticks, 4 in the last; the tilted pool within 2 kg/m³ at the end and 3.5 on the way; no scene worse than twice S5h's own distance |
| R4 go | the counted passes are at least 1.5 times under S5h's in two of the four red scripts, and in none over 1.1 times |
| K1 bits | the module equals the referee's pins |
| K2 speed | FH1's bar: 1.0 in every window of 10 s, nine scripts at 27 a side; a first measurement |

**Planted faults**, one edit each: a slow composite's face not summed; the half's impulse counted twice; the half's
impulse left out; neighbours four apart; a clock that never shortens; a clock changed inside a round; a look of the
box's beat for a composite's; the weight of the longest clock for each; an empty composite's clock free; a crossing's
neighbours left at their clocks; a face due with the slower side; a mask one bit off.

If R3 is missed, the clocks are held to 1 or 2 and it is read once more; missed again, the tier ends there and the
page keeps S5h.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| the passes' work against S5h's, four red scripts, 15 a side | 1.9 to 3.9 times less at the scenes' ends, none in the first 20 s of two | R4 | no kernel is typed |
| the host's seconds a second of the water, 27 a side | half to a third of S5h's in ice VII and the one fluid | 1.0 in every window of 10 s | told as it is; the page does not change |

## 7. Tasks

Task 1: the referee, R1 to R4, go or no-go. 2: its pins. 3: the kernel's fragment and its gate. 4: the planted faults.
5: the host's times, the results, the statements. 6: the page on `f_rounds`, on the research lead's word.
