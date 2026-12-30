# Brief 46: what the slip moves takes its motion along

Build mode. The cube of the kernel's own water stops in its scene "Triple point". This brief finds the cause in the
slip of steam and denser water between two layers and mends it in the beat's one fragment. A number "on trial" was
computed outside the tree. This file is edited in place as the build learns.

## 1. What it does

- **It carries the motion.** Steam rises and denser water sinks from one layer of composites to the next (`FLOW.md`,
  B8). S5h's beat moves their mass and their energy and leaves their motion along the layer behind. Here the mass
  takes its share of that motion along: the tow.
- **It stops the runaway.** A thin film of water above ice drains by up to a quarter a tick. With its motion left
  behind, its speed grows by up to a third a tick, to 4,682 m/s, until the kernel refuses the numbers.
- **It changes one fragment.** S6a is S5h with one text more, `src_s6a/9h_beat5.wat`. Every other fragment, the sheet,
  the calls and the arrays are S5h's.
- **What it hands up.** The page's scenes of both waters run on it at 9 to 27 composites a side. The clock of each
  place (brief 45) stands on this beat.
- **Not in it.** The upright motion; what leaves through the lid; a tick outside a beat (`f_tick`, `f_ticks`,
  `f_settle`), which keeps S5f's bits; a clock that differs from place to place.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| a face's momentum is its mass times its speed, and its mass is half of each composite beside it | exact | `FLOW.md`, B4 |
| the slip's caps: at most a quarter of the heavy phase above and of the light phase below a tick | 0.25 | `FLOW.md`, B8 |
| the kernel's own water, the page's Triple point, 15 a side, the page's start push: S5h stops | at 45.0 s of the water, 4 amounts refused, 177 reads off the sheet | on trial |
| the same with no push; with 3 hundredths and a three-thousandth of it | 72.5 s; 66.0 s and 42.0 s | on trial |
| where it stops: films in the layer above the ice | 1e-6 to 1e-1 kg/m³, level speeds of 60, 200, 400, 1,050 m/s one after another | on trial |
| the fastest level face before the stop, and beats with one over 60 m/s | 4,682 m/s; 745 of 4,550 | on trial |
| the same scene with the tow, to 50 s | 26.8 m/s at most, no beat over 60 m/s, 0 refused, 0 off the sheet | on trial |
| at 9 a side, and in published water at 15 | S5h runs clean | on trial |

**The arithmetic.** A film of mass `M` with speed `u` on its faces loses `q·M` a tick. With its momentum kept its
speed is `u/(1 − q)` after the tick. At the cap `q = 0.25` that is 4/3 a tick: a thousandfold in 24 ticks. With the
tow it stays `u`.

## 3. Choices made here

1. **The share is by mass.** Of a face's momentum the part that goes is the mass that goes over the mass of the two
   composites beside the face, both as they stood before the slip. So what stays moves as fast as before, whatever the
   caps let go, and the place that takes the mass gets it at the speed it had.
2. **Once a beat.** The tow is laid after the beat's last exchange, from the whole beat's masses. Every quotient is
   formed before any amount is laid. So the order of the pairs is free, and left and right are treated alike.
3. **What rises and what sinks each take their own.** The net mass that crosses is small where warm and cold water
   change places, and the motion they trade is not.
4. **The amounts are whole numbers.** Each leaves one face and enters the face over or under it. The two sums of level
   momentum keep still, and the five ledgers close to the unit.
5. **The energy stays as the exchange laid it.** Two speeds that mix lose a part of the motion's energy, and the next
   read finds that part as heat, as after the transport.
6. **The upright motion is left.** A composite that shares its room gives no water up through its upper face, so a
   fast upright face over a film carries none.
7. **What leaves through the lid leaves its motion.** A full composite under the lid stays full while it vents, so its
   mass cannot run down.
8. **The flow's own tick is left as it is.** S5f's text and S5v's gate stand on its bits.

## 4. Build, precisely

- **T1, the tow.** `c` is a composite of layer `k`, and `f` a level face between `c` and its neighbour `c'` in the
  same layer. `f⁺` and `f⁻` are the same face one layer up and down. `M`, `P` are the stores as the beat's push left
  them, before its slip. `U[c]` is all the mass that the beat's `m` exchanges move from `c` to the composite above:
  the steam that rises, and the light phase that goes up as denser water comes down. `W[c]` is all the mass that they
  move from `c` to the composite below: the heavy phase that sinks. Both are gross, in units of `M`, and what goes
  through the lid counts in neither. After the `m`-th exchange, for each of the two composites `c` beside each inner
  x and y face `f`:
  - `q = fl(P[f])/fl(M[c] + M[c'])`, 0.0 where that sum is not over 0;
  - `X = N(q·fl(U[c]))`: `P[f] −= X`, `P[f⁺] += X`;
  - `Y = N(q·fl(W[c]))`: `P[f] −= Y`, `P[f⁻] += Y`.

  Every `q` is formed from the stores before the slip, and none from an amount that this step lays. `fl` and `N` are
  the beat's. A refused `X` or `Y` counts once in `bad`. `M` and `E` are S5h's by bits. `PZ` does not move.
- **T2, the beat.** The slip is `$b_slip` at every `m`, 1 with the rest. Its list holds 136 bytes a pair: S5h's 48,
  the two masses, the places of the lower x and y face, and eight quotients. The tow stands between the last exchange
  and the heat.
- **T3, the module.** `kernel_s6a.wasm`, by `build_s6a.sh [out] [dir]`: `build_s5h.sh` on S5h's fragments with
  `src_s6a/9h_beat5.wat` in place of S5h's. The exports, the pages and the sheet are S5h's.
- **T4, the referee.** `water5/beat5.rs` with the tow as a switch that is off for S5h. `examples/pin6a.rs` writes
  `pins6a.json` in the shape of `PINS5H_SHAPE.md`: S5h's scripts, and four more with motion along the layers. `boil5`
  and `triple5` are pushed by 2.4 and 1.5 m/s² along x and y for their first 60 beats, held at 3 ticks and at the
  pick: `boilp.3`, `boilp.0`, `triplep.3`, `triplep.0`. The older pins keep their bytes.
- **T5, the gate.** `gate6a.mjs [module] [--no-cost]`, and `plants6a.mjs`.

## 5. Done when

| test | green iff |
|---|---|
| W1 bits | the module equals its pins at every record, and the files are the bytes `pins6a.sha256` lists |
| W2 the ledgers | the gate sums the five from memory: 0 at every record |
| W3 the tow | one beat of S5h's module and of this one from the same memory, at 1 and at 3 ticks, with steam, ice and motion: `M`, `E` and `PZ` equal by bits, and `PX`, `PY` apart by exactly what the gate's own arithmetic gives |
| W4 the film | the kernel's own water at 15 a side plays the page's Triple point to 60 s with nothing refused, no read off the sheet and no level face over 60 m/s |
| W5 the rest | H2 to H7 of S5h's gate stand on this module, but for the cost |

**Planted faults**, one edit each: no tow; the share by one composite's mass; the net mass for the gross; the
quotients formed after the exchanges; the amount kept by the face it leaves; the y faces left out; the steam that
enters a full composite left out; one tick's mass for the beat's.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FW1 the page's scenes from a fresh pool with the start push, both waters at 15 and 18 a side, past their last step | as part 2's | nothing refused, no read off the sheet | the scene is named and the cause sought before the page takes the module |
| FW2 the host's time a beat against S5h's, freezing and boiling at 15 and 27 a side | 1.02 | 1.05 | the quotients are formed only for composites that share their room or lie under one |
| FW3 the pick against single ticks in this module, S5h's scenes of part 2, root mean square | as S5h's | 0.3 K, 1 kg/m³, and 4 in the last | the slip's masses set a look of their own |

**What is not claimed.** The slip itself is a rule of thumb for how fast steam and denser water trade places inside a
composite, and stays one. Nothing here is set by a measured speed of a film.

## 7. Tasks

Task 1: the fragment and its build. 2: the referee and the pins. 3: the gate and its faults. 4: FW1 to FW3, the
results, the register, the statements. 5: the page on this module.
