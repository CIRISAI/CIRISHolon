# Discovery: the pump sweep's first band, the chip's clock under a switched load (amendments 9 to 11; counts as zero under amendment 2)

2026-12-09. Instrument: `array-drive1 sweep` at `05d12dde` (the capture), `sweep-read` at `221992bc`, `sweep-census`
and `sweep-sensors` at `6fefc97a`; device kernel `kernels/array_drive.cu` unchanged from the pilot. Arm ALL: an
injector at full strength on the odd SM of each of 36 pairs, a sensor on the even SM, the four source SMs sensing.
Band: `1` to `64 Hz` at 8 steps an octave, 49 driven steps and 5 with no drive, 6 s a step after a 2 s pre-settle with
the drive on, order drawn from the seed.

**The regime.** Every step started at 72 C and ended at 74 to 77 C, with no other process on the card, nothing lost
and all 36 sensors read. Every step is a clock void, which amendment 9's section 4 keeps: all 54 go from P4 at the
snapshot before to P0 at the snapshot after, 38 change p-state between the end of the pre-settle and the end of the
step, and every step starts with throttle bits `0x24` (software power cap and software thermal slowdown) and ends
with `0x04`. The card's limit read between captures (`pump/limit_read.txt`): enforced `55 W`, default `80 W`, maximum
`175 W`. A step's power is NVML's energy between the two snapshots over the trial's wall time. Records:
`array_drive1/pump/d9_all_b1/` (`sweep.json`, `lines.tsv`, `sweep_read.txt`, `line_census.txt`,
`sensors_and_work.txt`, the digest of the kept spectra), `pump/d9_show/`, `pump/shakedown/`. Nothing here concerns
anything beyond this card. Every read is discovery: it counts as zero until restaked alone and confirmed on fresh
captures (amendment 2, section 4).

## What it is

**A load switched on and off on half the chip moves the one clock of the whole chip, in steps about 20 ms apart, while
the card's mean power over a step stays at 54 to 63 W.** NVIDIA's documentation says the driver holds the board's
power limit by "reducing the clocks below requested clocks" (the `SwPowerCap` throttle reason); it gives no
interval. Yang, Adámek and Armour (SC24) measured these cards' power sensors updating every 20 ms on older
generations and about 100 ms on newer ones. A loop that acts at a fixed interval and is driven at a second rhythm
shows the images of sampling, which is what the lines below are (Whittaker, Nyquist, Kotelnikov, Shannon; in control
loops Hurewicz, Linvill, Ragazzini and Zadeh). The read needs nothing from the walk, and the stake's section 12
forecast it on 2026-12-06: a common cause through a shared clock controller that reaches every SM together, and
driven periodicities that a drive at twice their frequency does not pump.

## The reads

- **The power.** A step's mean power is `53.9` to `62.8 W`, driven or not.
- **The cycle counter is flat.** A work unit takes exactly `27,079` cycles on every sensor in every step. The chip's
  answer is in the clock's rate, cycles a nanosecond of the global timer. Amendment 5 expected it on the cycle
  counter.
- **One clock.** At the 43 drives whose line at the drive is `1 %` of the clock or more, the 36 sensors' lines agree
  in size to `0.018` to `1.68 %` (their standard deviation over their median) and in phase to `0.0001` to `0.0069 rad`
  (the circular standard deviation), which is `7` to `269` microseconds, at 100 microsecond bins
  (`sensors_and_work.txt`). `ChipLimits.lean` (`uniform_reading`, `uniform_onset`): readings that are one common
  value agree at every time and have one onset.
- **The line at the drive.** As a share of the clock; times its floor where the reader's floor rests on 12 bins or
  more (from 8 Hz up):

| drive | line | | drive | line | | drive | line |
|---|---|---|---|---|---|---|---|
| 1.00 Hz | `28.97 %` | | 6.73 Hz | `17.34 %` | | 26.9 Hz | `3.33 %` (36) |
| 1.41 Hz | `27.72 %` | | 8.00 Hz | `14.99 %` (42) | | 32.0 Hz | `2.16 %` (23) |
| 2.00 Hz | `27.82 %` | | 9.51 Hz | `14.86 %` (52) | | 38.1 Hz | `1.04 %` (24) |
| 2.83 Hz | `27.39 %` | | 11.3 Hz | `12.07 %` (50) | | 45.3 Hz | `0.19 %` (8) |
| 4.00 Hz | `25.07 %` | | 13.5 Hz | `10.99 %` (78) | | 49.4 Hz | `0.05 %` (1) |
| 5.19 Hz | `22.36 %` | | 16.0 Hz | `8.41 %` (51) | | 53.8 Hz | `0.10 %` (5) |
| 5.66 Hz | `18.68 %` | | 19.0 Hz | `6.92 %` (53) | | 58.7 Hz | `0.38 %` (18) |
| 6.17 Hz | `20.73 %` | | 22.6 Hz | `4.99 %` (44) | | 64.0 Hz | `0.44 %` (21) |

  This table reads the line at the drive only. The clock rule's worst deviation in a step is `31` to `48 %` below 5 Hz.
- **Above about 27 Hz the clock's largest line is not at the drive.** From `38 Hz` up its largest line below 30 Hz
  sits at the difference between the drive and the cadence: `11.90 Hz` at `3.32 %` for the `38.06 Hz` drive, `8.55 Hz`
  at `3.72 %` for `41.50`, `4.73 Hz` at `2.07 %` for `45.26`, `3.82 Hz` at `1.73 %` for `53.82`, `8.70 Hz` at `2.61 %`
  for `58.69`, `14.04 Hz` at `1.91 %` for `64.0`: 4 to 18 times the line at the drive. At `49.35 Hz` the line at the
  drive is at its floor and there is none at `0.67 Hz` (1.3 floors), while the clock's worst deviation is `13.6 %`,
  against `9.0 %` at `45.26` and `5.2 %` at `53.82 Hz`, and its largest low line is `3.10 %` at `0.31 Hz`.
- **A cadence of 50.02 Hz in the clock's answer** (`line_census.txt`). Of 452 lines of the clock's mean series that
  stand at 8 floors or more between `0.6` and `160 Hz` in the 49 driven steps, 103 are whole multiples of the drive
  (a random frequency is one `3.4 %` of the time) and 308 more are a multiple of the drive plus or minus one to three
  times `50.022 Hz` (chance `17.6 %`). Those 308 fix the cadence at `50.022 Hz`, median absolute deviation `0.024 Hz`:
  a tick of `19.99 ms`. With no drive the clock has no line at 50 Hz (at most 2 floors): the cadence shows only in
  the answer to a drive.
- **Its fractions.** Of the 41 lines left, the drive plus or minus fifths of the cadence takes 33 (`4.1` expected by
  chance) and odd tenths 18 (`5.5`); thirds take 1 (`2.2` expected), fifteenths 2 (`8.6`), quarters 3 (`2.3`),
  sevenths 2 (`6.2`), eighths 2 (`4.5`). At 5 floors, of 241 left, fifths take 149 (`23.9` expected). The answer
  carries the tick, five ticks and ten ticks. Three and fifteen do not appear.
- **The clock's slow turn.** With no drive the clock's largest line between `0.3` and `30 Hz` sits at `1.07 Hz` in 5
  of 5 steps here (`0.58` to `0.96 %`), in 2 of 2 no-drive steps of the shakedown and in its 200 Hz step (`1.3` to
  `1.5 %`). In the one no-drive step taken with the card at 60 C (`d9_show`) the clock is steady to `0.5 %`.
- **The 20 Hz drive.** In the shakedown it gave lines at every multiple of 5 Hz looked at: `10.07 Hz` at `1.87 %`
  (20 floors), with `5.04` (3.8 floors), `14.95` (8.9), `25.02` (12.2), `35.10` (8.2), `45.01` (6.6) and `75.07 Hz`
  (9.4). The drive's second and third harmonics fold on the cadence to `50.02 - 40 = 10.02 Hz` and
  `60 - 50.02 = 9.98 Hz`, both inside one bin of half the drive, and the odd lines are half the cadence plus or
  minus multiples of the drive. A second capture (`d9_show`) reads the line at half the drive at 30 floors. On this
  band's grid the line at half the drive is at `0.6` of its floor at `19.03 Hz` and `0.2` at `20.75 Hz`. Whether the
  line at 20 Hz sits at exactly half the drive or at the folds is what amendment 10's tongue reads; a capture of
  6 s cannot tell them apart.
- **Amendment 9's candidates.** The reader's statistic (the clock's mean series, the line at half the drive over its
  floor) has median `0.83` and median absolute deviation `0.54` over the 30 driven steps that have a floor at half
  the drive (those from `5.19 Hz` up), and two steps stand above `3.52`: `6.73 Hz` (4.1 floors) and `8.00 Hz` (3.7).
  Amendment 9's own statistic is the median over sensors on any series; the reader does not compute it yet. Half of
  `8.00 Hz` lies within `0.04 Hz` of the folds `2 x 50.02 - 12 f` and `13 f - 2 x 50.02`.

## The waveform, and how far the clock goes

Capture `d9_show` (four steps of 6 s, the card at 60 to 69 C), the clock over 10 ms blocks and folded on two drive
periods:

| drive | clock, mean | lowest | highest | the fold on two drive periods |
|---|---|---|---|---|
| none | `2,366 MHz` | `2,360` | `2,374` | steady: worst deviation `0.5 %` |
| 3 Hz | `1,879` | `1,438` | `2,372` | load on: `2,360`, `1,974`, `1,704`, `1,607`, `1,491` at steps about 27 ms apart, then held near `1,487`; load off: back to `2,360` the same way |
| 10 Hz | `1,847` | `1,470` | `2,311` | a staircase between about `1,600` and `2,195` with treads of about 20 ms |
| 20 Hz | `1,794` | `1,619` | `2,159` | the two drive periods differ: `1,663` to `2,010` in the first, `1,691` to `1,844` in the second |

The clock moves between the card's top clock, `2,360` to `2,374 MHz`, and what the full load is allowed at the limit,
near `1,487 MHz`. A square wave between `2,360` and `1,487` has a line of `28.9 %` of its mean, and the band read
`28.97 %` at 1 Hz: at slow drives the clock already goes the whole way between its two levels. The line at the drive
is the same in the three thirds of a capture at the drives where a third resolves it (`5.75`, `6.47`, `6.19 %` at
20 Hz; `24.9`, `25.9`, `26.1 %` at 3 Hz). It does not grow.

## The work done when the load is switched every 30 to 70 ms

The injectors' work is counted in slices run in their on halves (one counter an SM), over the 8 s of a step
(`sensors_and_work.txt`):

| drive | steps | injectors' work, million slices | card's mean power | slices a joule (spread within the band) |
|---|---|---|---|---|
| 1 to 2.5 Hz | 11 | `10.88` | `57.2 W` | `23,810` (`4.2 %`) |
| 2.5 to 5 Hz | 8 | `11.25` | `59.8 W` | `23,544` (`4.2 %`) |
| 5 to 7 Hz | 4 | `11.92` | `59.5 W` | `25,094` (`4.4 %`) |
| 7 to 16 Hz | 9 | `12.09` | `59.6 W` | `25,431` (`5.7 %`) |
| 16 to 30 Hz | 8 | `11.78` | `57.4 W` | `25,706` (`4.7 %`) |
| 30 to 65 Hz | 9 | `11.67` | `59.5 W` | `24,542` (`3.6 %`) |

At 7 to 16 Hz against 1 to 2.5 Hz the injectors do `11.1 %` more work at `4.2 %` more mean power: `6.8 %` more work a
joule. A shuffle of the two bands' steps does as well in 0 of 20,000 draws for the work and `0.0070` of them for the
work a joule. Switched slowly, the clock is low while the work is on; switched every 30 to 70 ms, the clock answers
late and part of the work runs while it is still high. The repeat of this read at 7 to 16 Hz and at 1 to 2.5 Hz, with
the work and the power counted, is owed as its own amendment; amendment 11's ladder has no step there and counts no
work.

## Against the walk

`DriveProgram.lean` has the walk's counterparts in kind: a drive of `m` multiplies a thing's mode by `m`
(`driven_frame_scaled_mode`), a thing at mode zero is untouched (`drive_at_rest`), and the frame is periodic with
period 32 in each mode label (`frame_period_32`). None of them is about sums and differences of two rhythms, and none
is tested here. `ChipClosure.lean` holds the arithmetic of two rhythms with an exact ratio and of a drive's cost; the
card's tick is `19.99 ms`, not 20. The stake's section 1 stands: the chip is dissipative and classical, the comparison
is in kind, and no walk number is carried to the chip. The in-kind expectation of the stake's line BUILD, growth and
lock at twice a natural frequency, is not what these reads show; that line's own protocol has not been run.

## Owed, each committed before its captures

The tongue from 18 to 22 Hz (amendment 10) with a capture long enough to part `10.00` from `9.98` and `10.02 Hz`; the
gain against seven drive strengths (amendment 11); the bands below 1 Hz and above 64 Hz; the ladder of locks; the pump
on the clock's slow turn at low strength (amendment 12); the repeat of the work read; the reader's corrections from
the review of 2026-12-09 (floors that rest on too few bins below about 8 Hz, the thirds at slow drives, amendment 9's
own candidate statistic, the lines at quarters of the drive); and a read that tells whether the 19.99 ms steps are in
the SM clock or in the global timer, which this instrument cannot part.
