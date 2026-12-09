# Discovery: the pump sweep's first band, the chip's clock under a switched load (amendments 9 to 11; counts as zero under amendment 2)

2026-12-09. Instrument: `array-drive1 sweep` at `05d12dde` (the capture) and `221992bc` (the reader, `sweep-read`),
device kernel `kernels/array_drive.cu` unchanged from the pilot. Arm ALL: an injector at full strength on the odd SM of
each of 36 pairs, a sensor on the even SM, the four source SMs sensing. Band: `1` to `64 Hz` at 8 steps an octave, 49
driven steps and 5 with no drive, 6 s a step after a 2 s pre-settle with the drive on, order drawn from the seed.
Every step started at 72 C and ended at 74 to 77 C, with no other process on the card, nothing lost and all 36 sensors
read. The card's power limit was enforced at `55 W` (its default is `80 W`, its maximum `175 W`) and its power-cap
flag was set after every step. Records: `array_drive1/pump/d9_all_b1/` (`sweep.json`, `lines.tsv`, `sweep_read.txt`,
`line_census.txt`, and the digest of the kept spectra); the shakedown's in `array_drive1/pump/shakedown/`. Nothing
here concerns anything beyond this card. Every read is discovery: it counts as zero until restaked alone and
confirmed on fresh captures (amendment 2, section 4).

## The finding

**A load switched on and off on half the chip moves the clock of the whole chip, and the card's power does not move.**

- **The power.** Every step drew `54` to `63 W`, driven or not.
- **The clock.** A work unit takes exactly `27,079` cycles on every sensor in every step: the cycle counter's read
  of a fixed work unit is flat. The chip's answer is in the clock's rate, cycles a nanosecond of the global timer.
- **One clock.** At the 43 drives where the line at the drive is `1 %` of the clock or more, the 36 sensors' lines
  agree in size to between `0.02` and `1.7 %` of the line (`0.13 %` or better at drives up to 5 Hz) and in phase to
  `0.007 rad` or better, which is `7` to `269` microseconds, at `100` microsecond bins. `ChipLimits.lean` (`uniform_reading`, `uniform_onset`): one clock gives one reading and one
  onset. The stake's section 12 expected a common cause that reaches every SM together; it does, to this resolution.
- **How far it moves.** The clock's line at the drive, as a share of the clock (times its floor):

| drive | line | | drive | line | | drive | line |
|---|---|---|---|---|---|---|---|
| 1.00 Hz | `28.97 %` | | 6.73 Hz | `17.34 %` (65) | | 26.9 Hz | `3.33 %` (36) |
| 1.41 Hz | `27.72 %` | | 8.00 Hz | `14.99 %` (42) | | 32.0 Hz | `2.16 %` (23) |
| 2.00 Hz | `27.82 %` | | 9.51 Hz | `14.86 %` (52) | | 38.1 Hz | `1.04 %` (24) |
| 2.83 Hz | `27.39 %` (26) | | 11.3 Hz | `12.07 %` (50) | | 45.3 Hz | `0.19 %` (8) |
| 4.00 Hz | `25.07 %` (80) | | 13.5 Hz | `10.99 %` (78) | | 49.4 Hz | `0.05 %` (1) |
| 5.19 Hz | `22.36 %` (114) | | 16.0 Hz | `8.41 %` (51) | | 53.8 Hz | `0.10 %` (5) |
| 5.66 Hz | `18.68 %` (43) | | 19.0 Hz | `6.92 %` (53) | | 58.7 Hz | `0.38 %` (18) |
| 6.17 Hz | `20.73 %` (57) | | 22.6 Hz | `4.99 %` (44) | | 64.0 Hz | `0.44 %` (21) |

  The clock rule's worst deviation in a step is `33` to `44 %` below 5 Hz.
- **The card's own tick.** Of 452 lines that stand at 8 floors or more between `0.6` and `160 Hz` in the 49 driven
  steps, 101 are whole multiples of the drive, 305 are a multiple of the drive plus or minus one to three times
  `50.020 Hz`, and 36 are the drive plus or minus a multiple of `10.004 Hz`; 10 are none of these. A random frequency
  does each by chance `2.8 %`, `15.0 %` and `8.8 %` of the time. The 293 lines that carry the cadence once to three
  times fix it at `50.020 Hz`, spread `0.023 Hz`: a tick of `19.99 ms`.
- **A drive that fits the tick is not answered.** At `49.35 Hz` the clock's line at the drive is `0.05 %`, at its
  floor, where it is `0.19 %` at `45.3 Hz` and `0.44 %` at `64 Hz`.
- **The clock's own slow turn.** With no drive the clock's largest line between `0.3` and `30 Hz` sits at `1.07 Hz`
  in 5 of 5 steps here (`0.58` to `0.96 %`) and in 3 of 3 steps of the shakedown (`1.3` to `1.5 %`).
- **Two drive periods at 20 Hz.** In the shakedown the `20.0 Hz` drive gave a line at `10 Hz` of `1.9 %`, 20 times
  its floor, with lines at every multiple of 10 Hz looked at; a 50 ms drive period and a 19.99 ms tick come back
  together after 100 ms, two periods of the one and five of the other. On this band's grid the line at half the
  drive is at `0.6` of its floor at `19.03 Hz` and `0.2` at `20.75 Hz`, where the lines stand at the drive plus and
  minus 10 Hz instead. Amendment 10's tongue reads the steps between.
- **Amendment 9's candidates.** The half line over its floor has median `0.83` and median absolute deviation `0.54`
  over the driven steps; two steps stand above `3.52`: `6.73 Hz` (`1.14 %` at half the drive, 4.1 floors) and
  `8.00 Hz` (`1.43 %`, 3.7 floors; its phase against the drive `-2.53`, `-2.37`, `-2.30` in the three thirds).

## The waveform, and how far the clock can go

Capture `d9_show` (four steps of 6 s, the card at 60 to 69 C; `array_drive1/pump/d9_show/`), the clock over 10 ms
blocks and folded on two drive periods:

| drive | clock, mean | lowest | highest | the fold on two drive periods |
|---|---|---|---|---|
| none | `2,366 MHz` | `2,360` | `2,374` | steady: worst deviation `0.5 %` |
| 3 Hz | `1,879` | `1,438` | `2,372` | load on: `2,360`, `1,974`, `1,704`, `1,607`, `1,491` at steps about 27 ms apart, then held near `1,487`; load off: back to `2,360` the same way |
| 10 Hz | `1,847` | `1,470` | `2,311` | a staircase between about `1,600` and `2,195` with treads of about 20 ms |
| 20 Hz | `1,794` | `1,619` | `2,159` | the two drive periods differ: `1,663` to `2,010` in the first, `1,691` to `1,844` in the second; the line at half the drive stands at 30 floors |

- **The two levels.** The clock moves between the card's top clock, `2,360` to `2,374 MHz`, and what the full load
  is allowed at the limit, near `1,487 MHz`. A square wave between `2,360` and `1,487` has a line of `28.9 %` of
  its mean. The band read `28.97 %` at 1 Hz and `25` to `29 %` from 1 to 4 Hz: at slow drives the clock already
  goes the whole way between its two levels, and it holds there for as long as the drive runs (the line is the same
  in the three thirds of a capture). It does not grow past them.
- **The hunt is the card's state.** With the card at 60 C and nothing driven the clock is steady to `0.5 %`. In the
  band, where the no-drive steps came at 72 C between driven steps, it moved `2.4` to `3.3 %` (`3.5` to `4.1 %` in
  the shakedown) and held the line at `1.07 Hz`.
- **The 20 Hz answer, a third time.** The line at half the drive stood at 20 floors in the shakedown and stands at
  30 here.

## Which whole numbers the card's rhythm uses

After the drive's own multiples and those shifted by one to three ticks, 41 of the 452 lines are left
(`pump/d9_all_b1/fraction_census.txt`). The drive shifted by fifths of the tick takes 33 of them (`4.0` expected by
chance) and by odd tenths 18 (`5.7`). Thirds of the tick take 1 (`2.1` expected), fifteenths 2 (`8.7`), quarters 3
(`2.1`), sevenths 2 (`6.1`), eighths 2 (`4.5`). At 5 floors, 242 are left: fifths 150 (`23.6` expected), odd tenths
119 (`33.4`), thirds 6 (`12.2`), fifteenths 19 (`51.1`), quarters 12 (`12.5`), sevenths 19 (`36.1`), eighths 15
(`26.4`). The card's rhythm is the tick, five ticks and ten ticks. Three and fifteen do not appear.

## The same power, more work when the load is timed against the tick

The injectors' work is counted in slices run in their on halves (one counter an SM), over the 8 s of a step:

| drive | steps | injectors' work, million slices | card's mean power | slices a joule |
|---|---|---|---|---|
| 1 to 2.5 Hz | 11 | `10.88` | `57.2 W` | `23,810` (`21,762` to `24,943`) |
| 2.5 to 5 Hz | 8 | `11.25` | `59.8 W` | `23,544` |
| 5 to 7 Hz | 4 | `11.92` | `59.5 W` | `25,094` |
| 7 to 16 Hz | 9 | `12.09` | `59.6 W` | `25,431` (`23,964` to `27,820`) |
| 16 to 30 Hz | 8 | `11.78` | `57.4 W` | `25,706` |
| 30 to 65 Hz | 9 | `11.67` | `59.5 W` | `24,542` |

Switched slowly, the clock is low exactly while the work is on. Switched every 30 to 70 ms, the clock answers late
and the work runs while it is still high: `11 %` more work in the same time than at 1 to 2.5 Hz, `3.6 %` more than
at 30 to 65 Hz, where the card holds one clock. A joule buys `7 %` more at 7 to 16 Hz than at 1 to 2.5 Hz; the
step-to-step spread of a joule's work is `8 %`, so that figure is read again with repeats in amendment 11's ladder.
The sensors run at `0.74` to `0.76` of their no-drive speed there, against `0.77` to `0.79` at slow drives.

## What it is in kind

A thing with its own tick, driven by a second rhythm, answers at their sums and differences and repeats when the two
come back together after whole numbers of each. `ChipClosure.lean` is that arithmetic: the return is the least
common multiple of the two periods (`joint_return`), in drive periods it is `b / gcd a b` and depends on their ratio
alone (`answerPeriods_scale`), and a drive that is a whole number of ticks is answered in one period
(`answerPeriods_eq_one_iff`). `Drive.lean` and `DriveProgram.lean` say the same of the walk: a
drive acts through a thing's own turn (`drive_at_rest`, `driven_frame_scaled_mode`) and the frame returns after a
whole number of turns (`frame_period_32`). The stake's section 1 stands: the chip is dissipative and classical, the
comparison is in kind, and no walk number is carried to the chip. The reads owed on the card, each committed before
its captures: the tongue (amendment 10), the gain (amendment 11), the bands below 1 Hz and above 64 Hz, the ladder of
locks, and the pump on the slow turn.
