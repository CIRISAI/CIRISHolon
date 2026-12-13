# MIRROR-1 results: one turn and one read give two light copies a law of their own, on the branch centred on the middle copy

2026-12-11. Stake `MIRROR1_STAKE.md`, frozen at `7c3a978c` after its one review. Campaign 131. Host and driver
`mirror1_run/` (`7b10cb36`), referee stage `br3ref mirror` (`kernel/s1x-br3`, `800db5c0`), lane R's kernel
(`6e83934a..`). Logs `mirror1_run/logs/`; the answer tables' digests `mirror1_run/logs/ANSWERS_SHA256.txt`.

**The regime of every number here:** the box of 21, V-C turned along direction 1 by `1/1024`, `1/512`, `1/256`, the
108 mirror modes, branch C (copies `-3 .. 2`) and branch Z (BREAK-RANK-ONE-3's, copies `0 .. 5`), 512 beats, the
read first and then the walk at place 0, strengths `3/4, 1/2, 1/4`.

## The finding

On the branch centred on the middle copy, the read reaches exactly 2 of the 5 light copies directly, the mirror's odd
pair, at 108 of 108 modes: their mass goes as the square of the turn (`1.998` and `1.997`) and as the read's own
rate (`1.093` and `1.094`). The second of the pair is 4 times the first (`4.003`, `4.011`, `4.034` at the 3 turns,
medians), the square of its copy number. Two of the other three take their mass at fourth order in the turn and
fall as the read grows stronger (`3.837` and `3.906` in the turn, `-0.929` and `-0.999` in the read, each at 90 of
108 modes). On BREAK-RANK-ONE-3's branch no light copy is reached this way. One turn and one read give two laws,
and which the light copies take is set by the branch the turned step is built on.

## Gates and plants (every gate green, 8 of 8 plants convicted)

| gate | read | plant |
|---|---|---|
| G-ZERO | the 5 sector starts keep their weight at 108 of 108 modes at each strength, largest `1.185e-13` against `9.550e-12`; `Gamma_b = 1.423162e-1, 8.178687e-2, 3.688337e-2` | P1 (diluted read): fails at 108 of 108 |
| G-EVEN | the 2 pairs' levels the same within `2.146e-14` (bar `7.461e-14`) at 108 of 108 modes and 3 turns; smallest split `8.462e-6` (bar `7.461e-12`) | P2 (branch Z's levels): fails at 108 of 108, differences `8.961e-4` to `1.416e-2` |
| G-TURN | 0 of 8,424 requests differ | P3 (all 3 directions turned): fails 648 of 648 |
| G-BITS | 96 of 96 referee series equal lane R's bit for bit | P4 (turn moved by `1e-9`): 96 of 96 differ |
| G-ONE | 10 of 10 light starts read at 108 of 108 modes | P5 (the heavy start's series): 0 of 10 |
| line O | | P6 (rates times `Gamma_b^-2`): O-NONE against O-PAIR |
| line V | | P7 (turns' labels squared): V-NONE against V-PART, `e_1`'s median `p` `1.314` against `2.629` |
| line B | | P8 (branch C's table): B-PAIR, 2 starts, against line O's 2 |

## The lines

| line | fired | forecast | the read |
|---|---|---|---|
| O | **O-PAIR** | O-PAIR, met | the direct-second starts on branch C are `o_1` and `o_2`, the 2 alone |
| V | **V-PART** | V-FOURTH | 2 of the even three are fourth starts (`e_2`, `e_3`); `e_1` is not |
| B | **B-NONE** | B-NONE, met | 0 of branch Z's 5 light starts are direct-second starts |

## Start by start

`p` is the order in the turn and `q` the order in the read, medians over the modes with the range; the counts are
modes of 108; the rates are medians at the turns `1/1024`, `1/512`, `1/256` at strength `1/2`.

| start | `p` | `q` | direct-second | fourth | rate at the 3 turns |
|---|---|---|---|---|---|
| C `o_1` | `1.998` (`1.988` to `2.003`) | `1.093` (`0.734` to `1.133`) | 108 | 0 | `8.569e-7, 3.421e-6, 1.368e-5` |
| C `o_2` | `1.997` (`1.991` to `2.010`) | `1.094` (`0.733` to `1.133`) | 108 | 0 | `3.430e-6, 1.372e-5, 5.519e-5` |
| C `e_1` | `2.629` (`2.019` to `3.562`) | `0.275` (`-0.785` to `1.026`) | 27 | 18 | `3.399e-6, 1.631e-5, 8.504e-5` |
| C `e_2` | `3.837` (`2.763` to `3.993`) | `-0.929` (`-1.122` to `0.062`) | 0 | 90 | `1.398e-7, 1.828e-6, 2.742e-5` |
| C `e_3` | `3.906` (`3.047` to `4.001`) | `-0.999` (`-1.120` to `-0.245`) | 0 | 90 | `1.529e-8, 2.176e-7, 3.371e-6` |
| Z `z_1` | `3.504` (`2.323` to `3.898`) | `-0.690` (`-1.045` to `0.639`) | 9 | 54 | `2.822e-6, 2.279e-5, 2.859e-4` |
| Z `z_2` | `3.367` (`2.246` to `3.883`) | `-0.573` (`-1.016` to `0.745`) | 9 | 36 | `2.884e-6, 1.909e-5, 2.257e-4` |
| Z `z_3` | `3.201` (`2.170` to `3.844`) | `-0.393` (`-0.982` to `0.851`) | 9 | 36 | `2.442e-6, 1.297e-5, 1.382e-4` |
| Z `z_4` | `2.942` (`2.095` to `3.750`) | `-0.105` (`-0.909` to `0.953`) | 18 | 18 | `1.594e-6, 7.900e-6, 6.029e-5` |
| Z `z_5` | `2.511` (`2.028` to `3.459`) | `0.401` (`-0.676` to `1.043`) | 36 | 0 | `5.352e-7, 2.546e-6, 1.268e-5` |

Beside: the median angle between `u_1` and `u_-1` is `2.064e-2`, `4.128e-2`, `8.260e-2` rad at the 3 turns, first
order in the turn. On branch C the odd pair's summed rate over the even three's is `1.1458`, `0.8056`, `0.3740` at
the 3 turns. The six-level form, which has no spin, gives the odd pair `0` and `5.6e-17`: the pair's mass is the
spin's doing, the part the form leaves out.

## What it states

- The odd pair's law is the read's rate times the square of the turn, the same at every one of the 108 modes, with
  the second copy at 4 times the first. It is a direct reach: the mirror turns the spin, the spin vectors of copies
  `j` and `-j` stand `j` times a first-order angle apart, and the read's plane holds both spin states.
- `e_2` and `e_3` take the other law: fourth order in the turn, and falling as the read's rate rises, the law
  BREAK-RANK-ONE-3 read for all five on a straight line of levels.
- `e_1`, the start that carries the copy with no partner, sits between the two (`p = 2.629`), direct-second at 27
  modes and fourth at 18. That is the review's first blocker, read: the copy at the zone's edge is reached directly.
- On BREAK-RANK-ONE-3's branch the same modes hold no pair. So the second law belongs to the centred branch, and
  the branch is the hand's: the process within the walk, at one place, that turns it (campaigns 44 and 133) decides
  which law the light copies take. Campaign 131's second light scale and the hand are one debt.
- No row of the fair table moves on this read. The sizes of the two laws against the measured mass ratios are
  campaign 131's next line, with the mixing (135).
