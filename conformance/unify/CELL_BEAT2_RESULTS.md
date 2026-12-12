# CELL-BEAT-2, results: what a wall shares on the beat with the read on

Campaign 38. Stake `CELL_BEAT2_STAKE.md`, frozen 2026-12-11 (`acae123c`). Read 2026-12-12 on the read-on tier of
CELL (`engine/kernel/kernel_cell_on.wasm`, 1,416 pins bit for bit with its twin and tier CELL's 4,628 on the same
kernel). 90 row sums, 0 failed; the two runners took 607 rows twice and 0 differ in any bit. Outputs:
`cell_beat2/gates.txt`, `read_H_staked.txt`, `read_P_staked.txt`, `read_H_plant_p6.txt`, `read_H_plant_p7.txt`,
`read_P_plant_p6.txt`, `read_P_plant_p7.txt`.

## The finding

**With the read on, a boundary cell shares a twentieth of what it holds with the read off.** After 512 beats at the
standing strengths (arm H) the three axis values are `0.035242`, `0.056210` and `0.037031` nats, mean `0.042828`.
Held by the pump (arm P) they are `0.024305`, `0.035965` and `0.025122`, mean `0.028464`. With the read off
CELL-BEAT-1 read `0.856883`. The mean on arm H is `0.9137` of `3/64 = 0.046875`, the share at which the count of
words on the one whole cone gives a cell of one Planck length.

**The convergence gate is red on both arms as staked, so every line fires its 0 branch.** The step from a chain of
24 sites to 48 is `3.15e-3` on arm H and `3.73e-3` on arm P against the bar `1e-3`. The numbers above are the
trend the stake asks for beside a red gate. They are not lines.

## Gates and plants

| gate | read | bar | state |
|---|---|---|---|
| G1 to G5, G8 | `cell_beat2/gates.txt` | the stake's | green; plants P1 to P5 and P9 caught |
| G6, convergence, arm H | largest step `3.15e-3` (`Lcap` 24 to 48); `Lcap` 48 to 96: `6.91e-4`, `4.27e-4`, `6.56e-4`; at `G = 128` on axis 0: `7.90e-4`; `G` 128 to 256: `2.51e-4`, `9.34e-5`, `2.18e-4`; `Lfac` 16 to 32: `4.60e-5` | `1e-3` | **red** |
| G6, convergence, arm P | largest step `3.73e-3` (`Lcap` 24 to 48); `Lcap` 48 to 96: `9.02e-4`, `6.02e-4`, `8.72e-4`; at `G = 128` on axis 0: `1.01e-3`; `G` 128 to 256: `3.56e-4`, `1.46e-4`, `3.10e-4`; `Lfac` 16 to 32: `6.66e-10` | `1e-3` | **red** |
| G7, the screw, arm H | `8.19e-16` nats | `1e-8` | green |
| G7, the screw, arm P | `5.72e-16` nats | `1e-8` | green |
| P6, `Lcap` at 12 | largest step `1.54e-2` (H), `1.74e-2` (P) | G6 must fail | caught on both arms |
| P7, axis 1's part doubled | `2.54e-4` (H), `5.51e-5` (P) nats | G7 must fail | caught on both arms |
| P8, one orbit scaled | acts on line A after green gates | line A must read NOT ALIKE | not reached: G6 is red |

## The lines (regime: the beat's walk read from the beat's start, the state `P_w`; arm H after 512 beats from a whole start at `delta = 3/512`, `h = 2/512`; arm P held by the pump at `delta = h = 0.02`, `a = 0.01`; `G = 256`, `Lfac = 16`, `Lcap = 96`)

| line | arm H | arm P |
|---|---|---|
| A, the three axes | **A0** | **A0** |
| B, the cell under the count of words | **B0** | **B0** |
| C, the count of words on the one whole cone | **C0** | **C0** |
| D, the walk on its fine lattice | **D0** | **D0** |
| E, one walk on the step | **E0** | **E0** |

## The trend, beside the red gate

| | arm H | arm P |
|---|---|---|
| the three axis values, nats for each boundary cell | `0.035242`, `0.056210`, `0.037031` | `0.024305`, `0.035965`, `0.025122` |
| their mean | `0.042828` | `0.028464` |
| over CELL-BEAT-1's `k_B = 0.856883` | `0.04998` | `0.03322` |
| 48 times the mean, against `9/4` | `2.0557` | `1.3663` |
| the cell that gives, Planck lengths | `0.9558` | `0.7792` |
| 3 times the mean, against `1/4` | `0.1285` | `0.0854` |

The axis values stand apart by `0.0210` on arm H and `0.0117` on arm P, as CELL-BEAT-1's did with the read off.
The two arms differ: the share is a price in the regime that holds the wall's state.

## What is owed

- **The longer ladder** (`CELL_BEAT2_AMEND1.md`, committed alone before any value above was seen): `Lcap` at 48,
  96 and 192, CELL-BEAT-1's sizes, on a fork of the tier that holds chains of 192 sites. The steps fall by `4.5`
  for each doubling on arm H and `4.1` on arm P, which puts the step from 96 to 192 at `1.5e-4` and `2.2e-4`. With
  G6 green the lines are read under amendment 1.
- The stake's section 7: which regime the horizon's wall is in. Arm H reads `0.9558` Planck lengths under the count
  of words on the one whole cone and arm P `0.7792`.
