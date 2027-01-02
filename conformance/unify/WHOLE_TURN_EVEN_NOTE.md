# An even schedule for light does not keep a thing at rest

2027-01-02. A probe beside `WHOLE_TURN_NOTE.md`, on its read R1 and with its programs (`whole_turn/walk.mjs`). The program is
`whole_turn_even/probe.mjs` and its output `whole_turn_even/RUN.txt`. No stake, no root document, no Lean.

## The question

A thing at rest gives off light only through whole turns of the clock: on a line clock the chance is zero (check C4). The
record's light takes its two steps a frame at two places of the frame, while the walker hops fifteen times a beat. Is the
chance made by that unevenness? If light's phase advances evenly with the walker's hops, does the chance go?

## The answer: no

The chance a beat for each unit of `e^2`, over 64 beats, 60,000 waves:

| Light's phase | The chance | By one, two, three whole turns |
|---|---|---|
| two steps a frame, at places 0 and 3 (the record's) | `11.67` | `2.07`, `1.75`, `7.84` |
| even over the half-cells hopped, at each hop's middle | `12.33` | `2.15`, `2.33`, `7.85` |
| even over the half-cells hopped, before each hop | `12.09` | `2.16`, `2.29`, `7.65` |
| even over the fifteen hops | `12.62` | `2.15`, `2.28`, `8.19` |

Every schedule gives what the record's gives, within a tenth. So the chance is not made by where light's steps stand.
It is made by the walker's own hops: a wave along one axis changes the walker's phase only on that axis's hops.

## Where the light goes

`whole_turn_even/where.mjs`, 200,000 waves, output `WHERE.txt`. By one, two and three whole turns the chance is `2.06`,
`1.68` and `8.24`.

- **At three whole turns,** two thirds of the chance: light's turn a step is `0.92` of half a turn, so its waves are
  shorter than a cell on more than one axis, and the walker ends mid-band, at `0.48` of half a turn. It is not light of
  whole cells that the walker cannot tell from none: `0.023` of it lies near such a wave, where an even spread has `0.109`.
- **At one whole turn:** `0.68` of it has a part on one axis only. The walker ends at `0.74` of half a turn and light at
  `0.21` a step, waves near five cells long. This is the stretch of every axis that `WholeTurn.none_escapes` proves.

## What this rules out

- **A schedule.** Shown above.
- **A light that goes as the walker goes, axis by axis.** Worked on paper, not run. Such a light is the beat itself on a
  thing of spin one: along an axis it keeps up with the front. `WholeTurn.none_escapes` holds of every light that does,
  so a thing at rest and the pair are still one to the clock on a stretch of every axis. It also keeps a charge of its own
  form and not the one the walker's hops carry. It is not taken further.

## What is left to solve for

The thing read at rest is the bare walker, which has no mass. A charge with no mass gives off light along its own line
on a line clock too, as soon as it moves: `3 k = 3 (k - l) + 3 l`. At rest the whole turn pays the same act. So the read
that is owed is R1 on a thing with a mass: the carrier with its reader in, a gap at no turn and at half a turn, beside
light on links a cell long, which has no wave shorter than a cell.
