# ARRAY-DRIVE-1 amendment 11: the gain, how little drive moves the clock and how far it goes

2026-12-09. On the research lead's word ("see how it can be used to both measure and amplify? how much can you
pump?"). Committed alone, before any capture of the ladder it defines. It adds one read to amendments 9 and 10, which
stand. Every read here is discovery under amendment 2's rule.

## 1. What was seen before this was written

Amendment 10's section 1, and the first ten steps of amendment 9's first band (arm ALL, full occupancy, 6 s a step),
the clock's mean series:

| drive | the clock's line at the drive | the clock rule's worst deviation |
|---|---|---|
| 1.09 Hz | `27.9 %` | `44 %` |
| 1.41 Hz | `27.7 %` | `39 %` |
| 2.18 Hz | `25.3 %` | `34 %` |
| 5.19 Hz | `22.4 %` (115 times its floor) | `35 %` |
| 6.73 Hz | `17.3 %` (64) | `36 %` |
| 20.75 Hz | `5.8 %` (45) | `16 %` |
| 29.34 Hz | `2.8 %` (26) | `16 %` |

At 20.75 Hz the line at half the drive is at `0.2` of its floor, where at 20.0 Hz the shakedown had it at 20 times
its floor. The card drew `54` to `62 W` in every step.

## 2. The ladder of drive strength (arm ALL)

- **Drive strength** is the injectors' occupancy: the share of each injecting SM's 32 warps that work in the on
  half. Seven strengths: `1/32`, `1/16`, `1/8`, `1/4`, `1/2`, `3/4`, `1`.
- **Frequencies:** `1.09`, `3`, `20` and `50 Hz`. Twenty-eight steps of 20 s and four with no drive, in an order
  drawn from the seed.
- **Read, at each of the 32 steps, on the clock's mean series:** the line at the drive and at half the drive, each against its
  floor; the clock's lowest and highest value over blocks of `10 ms`, as shares of its no-drive median; the card's mean
  power.
- **Printed, per frequency:** the line at the drive against the strength; the smallest strength whose line stands at
  5 times its floor or more; the gain, which is the clock's line (as a share of the clock) divided by the strength;
  whether the line grows in proportion to the strength or faster (the ratio of the line at each strength to the line
  at half that strength, against 2); and the largest swing reached, lowest to highest.

## 3. What the two uses are

- **Amplify:** a small share of the card's work, switched on and off, moves the clock of every SM. The gain above is
  its size.
- **Measure:** inside a tongue (amendment 10) the answer keeps the drive's rhythm while its phase moves with the
  card's own frequency. The slope of that phase against the drive's frequency across the tongue is the read's
  sensitivity, and it is printed with the tongue.

## 4. Gates and plants

Amendment 9's marks and records and the five reader plants stand. One plant is added, P-S6: a synthetic series whose
line at the drive is `0.01` at strength `1/4` and `0.04` at strength `1/2`, nonzero in the bins the plant acts on,
must print a ratio of 4 against 2 (faster than proportion); the same with `0.02` at `1/2` must print 2.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-DEVICE-CLASS.

- M-PLANT-OBS, M-PLANT-SECTOR: P-S6 is derived for this reader and is nonzero in the bins it acts on.
- M-BAR-FROM-THE-READ: the four frequencies were chosen after section 1's table; no bar is set from it. The
  5-times-floor mark is amendment 2's.
- M-DEVICE-CLASS: every capture is on the one card.

witness: none (a read of the chip's clock against its load; it states no Lean claim).
