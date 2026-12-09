# ARRAY-DRIVE-1 amendment 2: a discovery phase (sweeps, harmonics, resonances), and how a finding is confirmed

2026-12-07. On the research lead's direction: "Make sure the drive study is designed to discover, sweeps,
harmonics, resonances". Committed alone, before any block of any phase has run (the instrument is written and has
not been built). The frozen stake tests one frequency, one off-resonance control and seven fixed arms: it can
confirm or refuse what it names and can find nothing else. This amendment adds a phase that looks, and fixes now
how anything it finds becomes a result. It changes no arm, gate, plant, floor, bar or branch of lines SPEED, REFLECT
and BUILD, and nothing in DISCOVER decides any of those lines.

## 1. What was seen before this was written

No data of this stake. The instrument's earlier record (cited in the stake's section 12): spectral peaks at 12 to
20 Hz with 15 and 30 Hz a harmonic pair (exp117); an electrical rise near 2 ms (exp79); an earlier, disputed pace of
0.5 m/s (expC2). Arithmetic done today: a 15 Hz fundamental across a 20 mm die is a pace of `2 x 0.020 x 15 = 0.6`
m/s; a heat wave at 15 Hz travels at `sqrt(4 pi f D) = 0.13` m/s and decays over `sqrt(D / (pi f)) = 1.4` mm in
silicon (`D = 0.88 cm^2/s`).

## 2. What the walk says a sweep should show (in kind, stated before the phase)

- **A pump at twice a mode's frequency feeds it.** A time boundary couples the two bands at the gap frequency
  `Omega = 2 omega` (DRIFT-2 section 17), and a train of them at that frequency builds (DRIFT-2 amendment 2, the
  resonant train). So the response at `f` grows when the drive is at `2 f`: a subharmonic at half the drive.
- **Tongues.** Growth in a band of drive frequency around `2 f0 / n`, widest at `n = 1`, widening with drive
  strength, with a threshold in strength below which nothing grows.
- **The slab, not its parts.** The interior and the walls driven together do it; the walls alone and the interior
  alone do not, and a far drive does not.
- **A mode has a pace.** A standing or travelling mode shows a phase that changes steadily with position; a common
  outside drive (mains, the display, the scheduler) shows one phase everywhere.

## 3. The phase DISCOVER (after P0 and NULL, before INJ-CAL; every block under the stake's GPU-idle rule and voids)

Reads are on the stake's common grid of `100 us`, on raw binned durations only (section 7 of the stake stands:
no shared algorithm across sensors). For a frequency `f`, a sensor's **line** is the complex amplitude of its
series at `f` over the capture (a single-bin Fourier sum with a Hann window), and its **floor** is the 99th
percentile of the same amplitude over 200 circular shifts of that sensor's series.

| sweep | what is varied | what is read at every sensor |
|---|---|---|
| D1, the passive map | nothing driven; 4 captures of 180 s | every line above its floor from 0.5 Hz to 5 kHz; families `f, 2f, 3f, ...`; each line's phase against position |
| D2, the drive sweep | the slab at full occupancy (arm S's SMs), square wave, drive frequency stepped from 1 Hz to 2 kHz at 8 steps an octave (89 steps), 6 s each, in an order drawn from the block's seed | the line at the drive `f_d`, at `f_d / 2`, `f_d / 3`, `2 f_d`, `3 f_d`; growth of the `f_d / 2` line across the 6 s (slope of its log amplitude over six 1 s windows) |
| D3, the tongue | around each D1 line `f` in 2 Hz to 500 Hz (at most the eight strongest): drive at `2 f (1 + d)`, `d` from -10 % to +10 % in 21 steps, at occupancies 1/4, 1/2, 3/4, 1 | amplitude and growth of the line at `f`; phase lock (the circular variance of its phase against the drive's, over 1 s windows) |
| D4, the ladder | for the same lines: drive at `f/2`, `f`, `3f/2`, `2f`, `3f`, `4f` | the same |
| D5, the parts | at each D3 setting whose growth is above the D2 off-line median by 5 of its median absolute deviations: the slab, the walls alone, the interior alone, the far drive, power-matched as the stake matches S4, W, N, F4 | the same |
| D6, the place and the size | the same settings: the block at the lower, middle and upper third; widths 4, 8, 16, 24 SMs | the same; the phase map on both sides of the block |
| D7, the step | the source's step at four amplitudes | onset times as the stake reads them; the ring-down's lines after the step |

Printed for every sweep: the full table, not the best row; the drive's own harmonic content (a square wave has odd
harmonics, so a response at `3 f_d` alone is the drive, not the medium); the clock and power state of every
capture; the same sweep with the injectors' kernel running on the far SMs as its control.

## 4. How a finding becomes a result

DISCOVER reads count as zero. They are looked at freely, and that is the point of the phase. After DISCOVER:

1. At most **three** findings are chosen. Each is written as one line: the arm, the drive frequency and strength,
   the statistic (growth, lock, phase slope or pace change), its sign, and a bar equal to the 99.67th percentile
   (one per cent family-wise over three) of that statistic on NULL trials analysed with a phantom drive of the same
   settings.
2. Those lines are committed alone, as amendment 3, with everything DISCOVER printed already on the record.
3. Each is then run on **30 fresh blocks**, none of them used in DISCOVER, in an order drawn from the block seed,
   with its control arm in the same block. A finding that passes its bar in both halves of the fresh blocks (odd
   and even) is a result. One that does not is recorded as not repeated.
4. A planted fault for each: the same analysis on the fresh blocks with the drive labels shuffled must fail the bar.

The stake's own line BUILD stands as frozen beside this: its `f0` is still chosen by CHAR's rule, not by DISCOVER.
If DISCOVER and CHAR disagree on the mode, both are run and both are printed.

## 5. What a result here would say

A subharmonic that grows and locks at a drive of twice a line's frequency, in a tongue, for the slab and not for
its parts or a far drive, with a phase slope across the SMs: that is the walk's wall in time and its faster region,
in kind, in a physical medium. A sweep that shows only the drive's own harmonics, one phase everywhere, and the same
response from a far drive says the lines are driven from outside the chip and the slab does nothing to them. Both
are answers.

## 6. Instrument

The written kernel already takes a drive period per launch (`kernels/array_drive.cu`, `drive_period`); DISCOVER
needs one new sub-command that steps it and the occupancy from a seeded table, and the line and growth reads in
`stats.rs`. They are written after this commit and gated by the stake's G-ALG on synthetic series: a planted line
at a known frequency, amplitude and growth rate must be returned within its printed error, and a series with no
line must return none above the floor.
