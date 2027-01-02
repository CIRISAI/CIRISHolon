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

Light's turn a step, as a share of half a turn, averaged over what is given off: `0.21` at one whole turn, `0.59` at
two, `0.92` at three. Two thirds of the chance is light at the top of its band, with waves shorter than a cell. The rest
is not: at one whole turn the light's waves are near five cells long.

## What is left to solve for

- A light that goes as the walker goes, axis by axis, on the same hops. It is another step, with no one turn a wave, and
  it is not this probe. Owed for it: that it keeps the charge at every site, then R1 on it.
- Light on links three cells long, one step a beat: nothing given off at first order (`WholeTurn.shut_but_on_nodes`).
  Its chance at the next order, two lights, is not taken.
