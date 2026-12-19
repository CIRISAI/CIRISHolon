# CELL-BEAT-2, read under amendment 1: the wall's share with the read on

Campaign 38. Stake `CELL_BEAT2_STAKE.md` (frozen `acae123c`), amendment `CELL_BEAT2_AMEND1.md` (`490d0594`,
committed alone before any axis value was seen). Read 2026-12-12 on the read-on tier of CELL and its fork for
chains of 192 sites (`engine/kernel/kernel_cell_on192.wasm`, `SPEC_CELL_ON_AMEND1.md`, `SPEC_CELL_ON_AMEND2.md`).
Outputs: `cell_beat2/gates_amend1.txt`, `read_H_amend1.txt`, `read_P_amend1.txt`, the six
`read_*_plant_p*_amend1.txt`, the 14 sums at 192 sites and `jobs_amend1.txt`.

## The finding

**Under the count of words on the one whole cone, a wall with the read on gives a cell of `0.9559` Planck lengths
at the standing read and `0.7792` held by the pump.** A boundary cell shares `0.042828` nats after 512 beats at the
standing strengths (arm H) and `0.028464` held by the pump (arm P), against `0.856883` with the read off. One
Planck length is `3/64 = 0.046875` nats: arm H is `8.6 %` under it in the share and `4.4 %` under it in the cell.

**The gates are green and the lines are read.** Every chain-length step is under the bar on CELL-BEAT-1's ladder:
the largest is `6.91e-4` on arm H and `9.02e-4` on arm P against `1e-3`. The step from 96 sites to 192 is
`1.61e-4` and `2.25e-4`; amendment 1 forecast `1.5e-4` and `2.2e-4`.

## The fork, certified (amendment 1, section 4)

| check | read | state |
|---|---|---|
| the fork's own pins, chains to 192 sites, segments to 384 | 256 of 256 bit for bit with the twin | green |
| the frozen fragment's pins and tier CELL's, on the fork | 1,416 of 1,416 and 4,628 of 4,628 | green |
| plant P1 again, one multiply dropped in the eigenvalue routine | 0 of 256 pins match | caught |
| the stored sums stand: 66 stored rows taken again on the fork | 0 differ in any bit | green |
| its plant, one stored row's last bit flipped | 1 differs | caught |
| the twin's frozen pins written again | the frozen digest `efe2dcf0..` | green |

The fork's first build stopped at its first pin: the bound on the table's points was left at 4,096 where a chain
of 192 takes 8,192. `SPEC_CELL_ON_AMEND2.md` adds that row, committed alone before the rebuild; no pin had been
compared.

## Gates and plants

| gate | arm H | arm P | bar | state |
|---|---|---|---|---|
| G6, `G` 64 to 128 | `1.80e-4`, `9.12e-5`, `1.48e-4` | `3.48e-4`, `5.11e-5`, `2.78e-4` | `1e-3` | green |
| G6, `G` 128 to 256 | `2.51e-4`, `9.34e-5`, `2.18e-4` | `3.56e-4`, `1.46e-4`, `3.10e-4` | `1e-3` | green |
| G6, `Lcap` 48 to 96 | `6.91e-4`, `4.27e-4`, `6.56e-4` | `9.02e-4`, `6.02e-4`, `8.72e-4` | `1e-3` | green |
| G6, `Lcap` 96 to 192 | `1.61e-4`, `1.01e-4`, `1.54e-4` | `2.25e-4`, `1.52e-4`, `2.18e-4` | `1e-3` | green |
| G6, `Lcap` 96 to 192 at `G = 128`, axis 0 | `2.15e-4` | `2.67e-4` | `1e-3` | green |
| G6, `Lfac` 16 to 32 at `Lcap = 192` | `4.60e-5`, `2.94e-5`, `4.39e-5` | `5.37e-9`, `3.48e-9`, `5.16e-9` | `1e-3` | green |
| the stated precision `p` | `2.51e-4` | `3.56e-4` | | the band of every line is `1e-3` |
| G7, the screw | `8.19e-16` nats | `5.72e-16` nats | `1e-8` | green |
| P6, `Lcap` 12 in place of 48 | largest step `1.61e-2` | `1.84e-2` | G6 must fail | caught |
| P7, axis 1's part doubled | `2.54e-4` nats | `5.51e-5` nats | G7 must fail | caught |
| P8, one orbit scaled | line A reads NOT ALIKE, spread `2.153e-2` (`2.097e-2` with no plant) | line A reads NOT ALIKE, spread `1.202e-2` (`1.166e-2` with no plant) | line A must read NOT ALIKE | caught as staked |

1,024 rows at 192 sites, 0 failed, 0 taken twice. The sums at `G = 128` were taken on axis 0, the axis whose step
from 96 to 192 is largest at `G = 64` on both arms.

## The lines, read under amendment 1

Regime: the beat's walk read from the beat's start, the state `P_w`; arm H after 512 beats from a whole start at
`delta = 3/512`, `h = 2/512`; arm P held by the pump at `delta = h = 0.02`, `a = 0.01`; `G = 256`, `Lfac = 16`,
`Lcap = 96`.

| line | arm H | arm P |
|---|---|---|
| A, the three axes | **A2 NOT ALIKE**: `0.035242`, `0.056210`, `0.037031`; spread `2.097e-2` against `4.283e-5` | **A2 NOT ALIKE**: `0.024305`, `0.035965`, `0.025122`; spread `1.166e-2` against `2.846e-5` |
| B, the cell under the count of words | **B3 NARROWER**: `48 k_on / 36 = 0.057103` against `9/4`; cell `0.1593` | **B3 NARROWER**: `0.037952`; cell `0.1299` |
| C, the count of words on the one whole cone | **C3 NARROWER**: `48 k_on = 2.055725` against `9/4`; cell `0.9559` | **C3 NARROWER**: `1.366266`; cell `0.7792` |
| D, the walk on its fine lattice | **D3 NARROWER**: `3 k_on = 0.128483` against `1/4`; fine cell `0.7169` | **D3 NARROWER**: `0.085392`; fine cell `0.5844` |
| E, one walk on the step | **E3 NARROWER**: `k_on = 0.042828` against `9/4`; cell `0.1380` | **E3 NARROWER**: `0.028464`; cell `0.1125` |

Beside the lines, as the stake asks:

| | arm H | arm P |
|---|---|---|
| `k_on` over CELL-BEAT-1's `k_B = 0.856883` | `0.049981` | `0.033218` |
| the part of `k_on` from momenta within `pi/6` of the origin | `0.004903`, `0.1145` of it on `0.0269` of the grid | `0.005281`, `0.1855` of it |
| the wear's own share `k_wear` | `0.000961` on each axis | `0.001226` on each axis |
| `k_on - k_wear` | `0.041866` | `0.027238` |
| the mean kept length over the grid of 256 | `0.272676` | `0.213260` |

Each axis takes each value in turn over the beat's three frame starts (G7, `8.19e-16`), so the mean over the axes
is the same from every start. The wear's own share is alike on the three axes; the band's share is what stands
apart.

## What the read states

- With the read on, no count gives one Planck length in either regime at a part in a thousand. The count of words
  on the one whole cone is the nearest: `0.9559` at the standing read.
- The two arms differ by `0.1767` of a Planck length: the cell is a price in the regime that holds the wall's
  state (the stake's section 7).
- **A pilot off the staked point** (`cell_beat2/pilot_pump/`; grid 32, chains to 48, the pump's regime at 8 pump
  strengths): the share runs smoothly with the pump, from `0.0044` nats at a pump of `0.0025` to `0.528` at
  `0.32`. It crosses `3/64` near a pump of `0.016`, `0.8` of the read's strength. At a pump equal to the read it is
  `0.0598`, a cell of `1.129`.
- **A second pilot, the ratios** (`pilot_ratio_g32.txt`; the same grid, the turn and the read at `0.01, 0.01`,
  `0.015, 0.01` and `0.03, 0.02`, the pump at `0.25`, `0.5`, `0.74` and `1` of the turn): the share is set by the
  two ratios, the turn to the read and the pump to the turn. Doubling all three strengths moves it by `1.6 %` to `2.0 %`. At
  the record's standing ratio of turn to read, `1.5`, and a pump of half the turn, the cell is `0.924` and `0.933`
  Planck lengths, and it is one at a pump of `0.58` to `0.59` of the turn. With the turn equal to the read it is one at a
  pump of `0.80` of the turn.
- **Why the ratios** (`lean/CIRISHolon/HeldRatio.lean`, 4 theorems, no `sorry`; a planted sign is refused): the
  state a pump of strength `a` holds under a beat `M` is the inverse of `1 + ((1 - a) / a) (1 - M)` on the whole
  vector. A beat that removes `ε G` enters as `(1 - a) (ε / a) G`, so two scales at one ratio hold one state; what
  the pilot sees move is the factor `1 - a` and the beat's second order.

## What is owed

- Which regime the horizon's wall is in: what in the walk sets the pump against the read on the wall. With that
  number the cell is read at one point. The pump against the read is the ratio campaign 139's next order asks
  for (`a / delta`).
- Plant P8 is caught as staked, and line A reads NOT ALIKE with it and with no plant. A plant for line A that a
  read of NOT ALIKE can fail is a change to the stake, the research lead's.
- The staked read stands beside this one in `CELL_BEAT2_RESULTS.md`: as staked, gate G6 was red and every line
  fired its 0 branch. Which of the two the record carries is the research lead's.
