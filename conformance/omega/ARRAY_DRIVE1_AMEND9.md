# ARRAY-DRIVE-1 amendment 9: the pump, read on the cycle counter

2026-12-09. On the research lead's word ("use resonance, it is supposed to be pumpable, so pump it", "and under 1 Hz").
Committed alone, before any step of the sweep it defines is read. It adds one sweep and one arm to the discovery
phase of amendment 2, read as amendment 5 fixes. Nothing in the frozen stake's lines, arms, gates, floors or branches
changes. Every read here is discovery: it counts as zero and becomes a result only by amendment 2's section 4 (at most
three findings, restaked alone, 30 fresh blocks, both halves, a shuffled-label plant).

## 1. What was seen before this was written

- P0 (`ARRAY_DRIVE1_P0.md`): on the wall timer no sensor's step was resolved and G-WAVE read red; the stored trials
  hold the wall-timer series only.
- Amendments 7 and 8 (`array_drive1/discover/DIAL_FIRST.md`): the walk as the medium W2 on the card, 378 captures
  bit-equal to the twin.
- The card under load in this session: the software power cap set (`0x4`), `55 W`, the SM clock at `1,275 MHz` under a
  full compute load against `2,355 MHz` with sensors alone.
- A shakedown of the sweep's instrument, five steps of 6 s in arm ALL (no drive, 20 Hz, no drive, 200 Hz, 3 Hz):
  - the work unit takes the same number of cycles in every bin: the cycle-counter series is flat, and the chip's
    response is on the wall timer and on the ratio, which is the SM's clock against the global timer;
  - with no drive, and with the 200 Hz drive, the clock's mean series holds a line at `1.07 Hz` of `1.3` to `1.5 %`
    (three of three steps), and the clock rule's worst deviation is `3.5` to `4.1 %`;
  - with the 20 Hz drive the clock moves `6.4 %` at 20 Hz (100 times its floor), with lines at 10, 30, 70, 80, 90,
    120 and 130 Hz (`1.9 %` at 10 Hz, `4.6 %` at 30 Hz); with the 3 Hz drive it moves `25 %` at 3 Hz, with lines at
    47 and 53 Hz. Those are 50 and 100 Hz plus and minus multiples of the drive: the card has a 50 Hz cadence that
    mixes with the drive, and the line at half of 20 Hz is also `50 - 2 x 20`;
  - with the 200 Hz drive nothing stands at 200 Hz (`0.9` of its floor);
  - the card draws `55` to `60 W` with its power cap set, and a 6 s step takes it from 72 to 75 or 76 C;
  - the reader's four plants each read as stated (0 missed).

## 2. What the walk says a pump shows (in kind)

- `Drive.lean`: a region that ticks `m` times carries the front `m` times as fast (`slab_front_twice`,
  `m_tick_slab_perm`), with zero net flux through every cut (`slab_flux_zero`), and the reversed drive undoes it
  (`reverse_slab_undoes`). `DriveProgram.lean`: a drive of `m` turns mode `k` into mode `m k`
  (`driven_frame_scaled_mode`), the same for every `m` that agrees modulo 32 up to a sign (`driven_frame_mod_32`).
  Every driven step is a permutation of the sites, so the Lean proves no growth of amplitude.
- DRIFT-2 (sections 13 to 18, cited in the stake's section 1): a time boundary reflects part of a moving pattern, and
  boundaries repeated at twice a mode's frequency add in phase.
- In kind, then: a drive at frequency `f` that meets one of the medium's own lines at `f / 2` shows a line at `f / 2`,
  held in phase with the drive and larger late in the capture than early; a drive that meets none shows no line at
  `f / 2`. The stake's section 1 stands: the chip is dissipative and classical, every comparison is in kind, and no
  walk number is carried to the chip.

## 3. The sweep (D9)

- **Arms.** ALL: an injector at full occupancy on the odd SM of every pair outside the source's (36 injectors), a
  sensor on the even SM of every pair (the pilot found the two SMs of a pair in lockstep). S: the slab of the stake
  (the four interior SMs and the two wall pairs). C0: no injector.
- **Drive.** The stake's square wave (on for half a period, off for half), at 8 steps an octave, in three bands run
  in this order: `1` to `64 Hz` (49 steps of 6 s), `0.1` to `0.95 Hz` (27 steps of 60 s), `70` to `2,048 Hz` (40
  steps of 6 s). One step in ten carries no drive. Within a band the order is drawn from the committed seed.
- **Read, at every step, on every sensor, on three series** at `0.1 ms` bins, each as its relative deviation from its
  own mean: the work unit's time on the wall timer, its time on the cycle counter, and their ratio (the SM's clock
  against the global timer). The Hann-windowed line at `f / 2`, `f`, `2 f` and `3 f` (amplitude, and phase against
  the drive's origin), each against its floor (the median of the same sensor's spectrum from `0.8` to `1.25` of the
  line, the drive's own lines left out). The lines of the sensors' mean series in the three thirds of the capture.
  The whole spectrum of every step is kept.
- **A candidate.** A drive frequency whose line at `f / 2`, as the median over sensors of line over floor, stands
  above the median of that number over all driven steps of its band by 5 of its median absolute deviations
  (amendment 2's rule for D5), on at least one series. A step whose `f / 2` lies within `0.5 Hz` of 50 or 100 Hz plus
  or minus a whole multiple of the drive is the cadence's mixing and is not a candidate.
- **The pump on a candidate.** Five captures of 30 s at the candidate's drive frequency and five at `1.19` times it,
  taken in turn: the half line of the sensors' mean series in consecutive windows of 8 drive cycles (the stake's
  R-BUILD), its growth from the first window to the last, and the spread of its phase across the five captures.
- **The pump on the clock's own line.** `f0` is the largest line of the clock's mean series between `0.3` and
  `30 Hz`, as the median over the first band's no-drive steps. Five captures of 60 s at `2 f0` and five at
  `2.38 f0`, taken in turn, read the same way (the stake's S-RES and S-OFF, on arm ALL), with five captures of 60 s
  with no drive between them as the line's own size.

## 4. Gates and plants

- The card's marks: a step starts at or below 72 C; the sweep stops at 85 C. Every step records the temperature, the
  power, the throttle flags, the clock rule's worst deviation and whether another process was on the card. A step
  with another process on the card is not read.
- The clock rule's void is recorded and does not remove a step here: the clock's own response to the drive is one of
  the three reads.
- Plants on the reader, each a synthetic series that is nonzero in the bins the plant acts on (`array-drive1
  sweep-plants`): P-S1, a line planted at half the drive frequency at a twentieth of a bin's noise comes back within
  5 % in amplitude and 0.05 rad in phase; P-S2, nothing planted reads below a fifth of P-S1's line; P-S3, a planted
  doubling across the capture reads between 1.8 and 2.2; P-S4, the spectrum's peak reads a planted amplitude within
  10 %.
- A shuffled-label plant is owed at the restake, as amendment 2 section 4 has it.

## 5. What a read here says

A line on the wall-timer series and the ratio that is absent from the cycle-counter series is the SM clock moving
under the drive. A line on the cycle-counter series is the work unit taking a different number of cycles. Which of
the card's systems carries either is not read by this sweep. Nothing here is a measurement of light's speed, and
nothing here concerns anything beyond this card.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-DEVICE-CLASS.

- M-PLANT-OBS, M-PLANT-SECTOR: the plants are derived for this reader and each is nonzero in the bins it acts on.
- M-BAR-FROM-THE-READ: the candidate rule is amendment 2's, fixed on 2026-12-06; the shakedown's five steps set no bar.
  `f0` is taken from no-drive steps and read on driven captures, as the stake takes `f0` from CHAR.
- M-DEVICE-CLASS: every capture is on the one card; no bit-identity is claimed for a capture of the chip's timing.

witness: `CIRISHolon.Drive.slab_front_twice`, `CIRISHolon.Drive.m_tick_slab_perm`,
`CIRISHolon.Drive.reverse_slab_undoes`, `CIRISHolon.Drive.driven_frame_scaled_mode` (what the walk says of a
drive; the sweep reads the chip and tests none of them).
