# CELL-BEAT-1, results: the cut's entropy on the beat, and the cell under four arms

Campaign 38. Stake `CELL_BEAT1_STAKE.md`, frozen 2026-12-11 (`1a08af24`). Read 2026-12-11 on tier CELL
(`engine/kernel/kernel_cell.wasm`, sha256 `8ca80cae…55ebd1`, 4,628 pins bit for bit with its twin). 81 row sums,
0 failed. Outputs: `cell_beat1/read_staked.txt`, `read_plant_p6.txt`, `read_plant_p7.txt`, `read_plant_p8.txt`,
`gates.txt`, the sums `cell_beat1/sum_*.jsonl`.

## The finding

**On the beat a boundary cell of the filled band holds `k_B = 0.856883` nats, the mean of three axis values
`0.731001`, `1.088167`, `0.751481`.** Each axis takes each of the three values in turn as the beat is read from its
three frame starts, to `1.65e-14`; the mean is the same number at every frame start. The frame alone holds
`0.434303` (`0.193870`, `0.388739`, `0.720300`). The beat has 36 cones and each carries `w_B = 0.023802`; the
frame's 8 carry `0.054288` each.

**No arm gives a cell of one Planck length.** Under the count of words the beat's cell is `0.7126` Planck lengths;
the frame's value gave `1.076`. One lies between the frame's read and the beat's.

## Gates and plants

| gate | reading | bar | |
|---|---|---|---|
| G1 to G5, G7 chain by chain | `cell_beat1/gates.txt`: 4,628 of 4,628 pins; CELL1's three values to `4.74e-7`; the beat as three frames to `1.44e-15`; the screw on 48 chains to `3.12e-13`; 8 and 36 cones, 0 missing, 0 extra | each its own | green |
| G6, convergence | largest step `5.05e-4`; `Lcap` 96 to 192 at `G = 64`: `1.21e-4`, `8.12e-5`, `1.18e-4`; at `G = 128` on axis 0: `1.61e-4`; `Lfac` 16 to 32: `4.78e-9`; stated precision `p = 1.61e-4` | `1e-3` | green |
| G7, the screw on the read | largest difference `1.65e-14` over three links and three grids | `8.57e-10` | green |

| plant | must | read | |
|---|---|---|---|
| P1 to P5, P7 chain by chain | each its gate red | `gates.txt` | caught |
| P6, `Lcap` at 12 | G6 red | largest step `8.39e-3` against `1e-3` | caught |
| P7, the axes not cycled, on the read | G7 red | largest difference `9.32e-1` against `8.57e-10` | caught |
| P8, one orbit of the screw scaled | line A NOT ALIKE | spread `3.499e-1` against `8.569e-4`: NOT ALIKE | caught |

P8 moves the spread from `3.572e-1` to `3.499e-1`. The unplanted read is NOT ALIKE as well, so on this read P8
shows the line responds to its three values and does not separate the two branches.

## The lines (regime: the filled band of the beat's walk, read from the beat's start, the read off; `G = 256`, `Lfac = 16`, `Lcap = 96`)

| line | branch fired | numbers |
|---|---|---|
| A, the three axes on the beat | **A2 NOT ALIKE** | largest spread across the axes at one start `3.572e-1` against `8.569e-4` |
| B, the cell under the count of words | **B3 NARROWER** | `k_W = 48 w_B = 1.142511` against `9/4`; `w_B = 0.023802` against `3/64 = 0.046875`; cell `0.7126` Planck lengths |
| C, the cell under CELL1's rule | **C3** | `k_lo = 1.2627`, `k_hi = 1.9819`; cell `0.7491` to `0.9385` Planck lengths, one above the bracket |
| D, the walk on its fine lattice | **D2 WIDER** | `3 k_B = 2.570650` against `1/4`; fine cell `3.2066` Planck lengths |
| E, one walk on the step | **E3 NARROWER** | `k_B = 0.856883` against `9/4`; cell `0.6171` Planck lengths |

The nine values:

| read from | axis 1 | axis 2 | axis 3 | mean |
|---|---|---|---|---|
| the beat's start | 0.731001 | 1.088167 | 0.751481 | 0.856883 |
| the second frame's start | 0.751481 | 0.731001 | 1.088167 | 0.856883 |
| the third frame's start | 1.088167 | 0.751481 | 0.731001 | 0.856883 |

## Reported beside, firing no line

The beat read from each of its fifteen sub-step starts, `G = 64`: five values occur, `0.731104`, `0.751588`,
`0.920743`, `0.937929`, `1.088206`; the mean over the axes at the five starts of a frame is `0.856966`, `0.925908`,
`0.870086`, `0.982292`, `0.919079`, and repeats each frame. The beat's start, where the frame's one read sits, is
the start with the smallest mean.

## What the outcomes state (the stake's section 7)

- **A2:** the cut's entropy depends on the axis on the beat as it does on the frame. The sizes: `0.731 : 1.088 :
  0.751` on the beat against `0.194 : 0.389 : 0.720` on the frame; largest over smallest falls from `3.72` to
  `1.49`. Over the beat's three frame starts each axis holds the same three values.
- **B3:** the cell under the count of words is `0.7126` Planck lengths, and the count of species is owed.
- **D2, E3:** the fine lattice's cell is `3.2066` and one walk's `0.6171` Planck lengths.
- No outcome moves a row of the fair table by itself. The read goes to the research lead with its numbers.

## What the forecast said

The stake forecast no number for `k_B` and fixed three targets, `27/16`, `1/12` and `9/4`, each at a part in a
thousand. `k_B = 0.856883` meets none: it is `0.508` of the first, `10.3` times the second and `0.381` of the third.

## Owed

The entropy with the read on, and the bosons' own weights on the beat (arm R borrows CELL1's). The count on the wall
with the read on is debt 5's next run (`GAPS_18.md`).
