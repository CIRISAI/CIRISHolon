# The rule's rows on the beat: arithmetic (KEPT-READ-1, reading B)

Sources: `beat_rows.mjs` (`beat_rows.out`) and `rule_on_beat.mjs` (`rule_on_beat.out`) beside this page, arithmetic on the
spine's walk (`StraightLine.frame`, `beat`, `wave`); `conformance/omega/PERIOD_SPEEDS1_RESULTS.md` (Beat P, lattice 32).
No kernel run. Regime: the beat, three frames with the axes turned; speeds per frame in units of light's speed, along the
read's line (the middle axis); the band `e^(-i omega)` with `omega = arccos` of the beat's cosine (the other band turns
every velocity's sign).

## The three rows' momenta on the beat

| row | momentum | returns on the beat | period (beats) | speed along the line |
|---|---|---|---|---|
| fast | `(0, pi/8, 0)` | yes | 16 | `+1` |
| fast | `(0, -pi/8, 0)` | yes | 16 | `-1` |
| period 3 or 6 | `(pi/4, pi/4, 0)` | no (beat cosine `-(1 + 2 sqrt 2)/4`) | none | `-0.119136` |
| period 3 or 6 | `(pi/4, -pi/4, 0)` | no | none | `+0.119136` |
| rest | `(pi/2, 0, pi/2)` | yes | 4 | `-1/3` (the other band `+1/3`) |

## The beat's own returning patterns (PERIOD-SPEEDS-1, Beat P)

| period (beats) | modes | speed along one axis | `|v|` |
|---|---|---|---|
| 3 | 72 | `0.175940` to `0.433013` | `0.324082` to `0.511443` |
| 4 | 720 | `0` to `1` | `0.255122` to `1` |
| 6 | 72 | `0.016510` to `0.560841` | `0.272666` to `0.623391` |
| 8 | 96 | `0` to `1` | `0.333333` to `1` |
| 16 | 192 | `0` to `1` | `0.333333` to `1` |
| 32 | 384 | `0` to `1` | `0.333333` to `1` |

None is at rest. None has `3^(-1/2) = 0.577350` along an axis at periods 3 or 6.

## `4 / (1 - v)^2` with these speeds (units of the lightest)

The record (one frame repeated): `1`, `4`, `12 + 6 sqrt 3 = 22.392305`; gap ratio `(m3^2 - m1^2)/(m2^2 - m1^2) = 33.361021`.

**The carried momenta.** Fast: `v = +1` is `g = 0`; `v = -1` gives `1`. Period 3 or 6: `k1 = +pi/4` (`v = -0.119136`) gives
`3.193701`, `k1 = -pi/4` (`v = +0.119136`) gives `5.155161`. Rest: `v = -1/3` gives `2.25`, `v = +1/3` gives `9`.

| triple | masses | gap ratio |
|---|---|---|
| lightest, `k1 = +pi/4`, rest at `-1/3` | `1`, `2.25`, `3.193701` | `2.264548` |
| lightest, `k1 = +pi/4`, rest at `+1/3` | `1`, `3.193701`, `9` | `8.695911` |
| lightest, `k1 = -pi/4`, rest at `-1/3` | `1`, `2.25`, `5.155161` | `6.295554` |
| lightest, `k1 = -pi/4`, rest at `+1/3` | `1`, `5.155161`, `9` | `3.127970` |

**The beat's own returning patterns.** Masses with the read (`v > 0`) and against it (`v < 0`) over each period's range of
speed along an axis: period 3, with `5.8904` to `12.4427`, against `2.8926` to `1.9479`; period 6, with `4.1354` to
`20.7404`, against `3.8711` to `1.6419`; periods 4, 8, 16, 32, with `4` to unbounded, against `4` to `1`. The lightest, `1`,
is at `v = -1` (periods 4, 8, 16, 32). The record's `4` is at `v = 0`, which no beat pattern has; `22.392305` is inside
period 6's range with the read, at `v = 0.577350`, which no period-6 pattern has along an axis (largest `0.560841`, mass
`20.7404`). No triple is fixed by these ranges, so no gap ratio is given.
